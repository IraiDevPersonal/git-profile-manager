import { ipcMain, type IpcMainInvokeEvent } from 'electron'
import { ZodError } from 'zod'
import { IpcChannels } from '@shared/ipc-channels'
import type { ActivationResult, GitStatus, GitUser, SshKeyInfo, UsersListResult } from '@shared/types'
import { createUserSchema, updateUserSchema } from '@shared/validation'
import type { DatabaseService } from './services/database'
import type { GitService } from './services/git'
import type { SSHService } from './services/ssh'
import { AppError, NotFoundError, ValidationError } from './utils/errors'
import { idSchema } from './utils/validators'
import { logger } from './services/logger'

function formatZodError(error: ZodError): string {
  return error.issues.map((issue) => issue.message).join('; ')
}

interface Dependencies {
  db: DatabaseService
  git: GitService
  ssh: SSHService
}

function handle<Args extends unknown[], Result>(
  channel: string,
  fn: (...args: Args) => Promise<Result> | Result
): void {
  ipcMain.handle(channel, async (_event: IpcMainInvokeEvent, ...args: Args) => {
    try {
      return await fn(...args)
    } catch (error) {
      if (error instanceof ZodError) {
        const message = formatZodError(error)
        logger.warn(`${channel} rejected input`, { issues: error.issues })
        throw new Error(message)
      }
      if (error instanceof AppError) {
        logger.warn(`${channel} rejected`, { code: error.code, message: error.message })
        throw new Error(error.message)
      }
      logger.error(`${channel} failed unexpectedly`, { error: String(error) })
      throw new Error('Ocurrió un error inesperado. Revisa app.log para más detalles.')
    }
  })
}

/** Registers every IPC endpoint. Handlers stay thin — logic lives in services. */
export function registerIpcHandlers({ db, git, ssh }: Dependencies): void {
  handle<[], UsersListResult>(IpcChannels.UsersList, () => ({
    users: db.getUsers(),
    activeUserId: db.getActiveUserId()
  }))

  handle<[unknown], GitUser>(IpcChannels.UsersCreate, (input) => {
    const parsed = createUserSchema.parse(input)
    return db.createUser(parsed)
  })

  handle<[unknown, unknown], GitUser>(IpcChannels.UsersUpdate, async (rawId, rawUpdates) => {
    const id = idSchema.parse(rawId)
    const updates = updateUserSchema.parse(rawUpdates)

    const before = db.getUserById(id)
    if (!before) throw new NotFoundError('el perfil', id)

    const isActive = db.getActiveUserId() === id

    // Editing the profile that's currently active must re-apply the change to the
    // real git config right away — otherwise the DB and the system fall out of
    // sync until the user deactivates and reactivates it. Validate before writing
    // so a bad key edit doesn't leave the DB updated but the sync silently failed.
    if (isActive) {
      const merged = { ...before, ...updates }
      const keyCheck = await ssh.validateKeyPath(merged.sshKeyPath)
      if (!keyCheck.exists) {
        throw new ValidationError(`No se encontró la key SSH en "${merged.sshKeyPath}"`)
      }
    }

    const updated = db.updateUser(id, updates)

    if (before.sshHostAlias !== updated.sshHostAlias) {
      await ssh.removeConfigBlock(before.sshHostAlias)
    }

    if (isActive) {
      await git.activate(updated)
      await ssh.ensureConfigBlock(updated)
    }

    return updated
  })

  handle<[unknown], void>(IpcChannels.UsersDelete, async (rawId) => {
    const id = idSchema.parse(rawId)
    const user = db.getUserById(id)
    if (!user) throw new NotFoundError('el perfil', id)
    db.deleteUser(id)
    await ssh.removeConfigBlock(user.sshHostAlias)
  })

  handle<[unknown], ActivationResult>(IpcChannels.UsersActivate, async (rawId) => {
    const id = idSchema.parse(rawId)
    const user = db.getUserById(id)
    if (!user) throw new NotFoundError('el perfil', id)

    const keyCheck = await ssh.validateKeyPath(user.sshKeyPath)
    if (!keyCheck.exists) {
      throw new ValidationError(`No se encontró la key SSH en "${user.sshKeyPath}"`)
    }

    await git.activate(user)
    await ssh.ensureConfigBlock(user)
    db.setActiveUserId(id)

    return { activeUserId: id }
  })

  handle<[], GitStatus>(IpcChannels.GitGetStatus, () => git.getStatus())

  handle<[], SshKeyInfo[]>(IpcChannels.SshListKeys, () => ssh.listAvailableKeys())
}
