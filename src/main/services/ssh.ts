import { access, constants, mkdir, readFile, writeFile } from 'fs/promises'
import type { GitUser } from '@shared/types'
import { expandHome, getSshConfigPath, getSshDir } from '../utils/paths'
import { SshConfigError } from '../utils/errors'

const MARKER_START = (alias: string): string => `# >>> git-config-manager:${alias} >>>`
const MARKER_END = (alias: string): string => `# <<< git-config-manager:${alias} <<<`

function escapeRegExp(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
}

function buildBlock(user: GitUser): string {
  const keyPath = expandHome(user.sshKeyPath)
  return [
    MARKER_START(user.sshHostAlias),
    `Host ${user.sshHostAlias}`,
    `  HostName ${user.sshHostName}`,
    '  User git',
    `  IdentityFile ${keyPath}`,
    '  IdentitiesOnly yes',
    MARKER_END(user.sshHostAlias)
  ].join('\n')
}

function stripBlock(content: string, alias: string): string {
  const pattern = new RegExp(
    `\\n?${escapeRegExp(MARKER_START(alias))}[\\s\\S]*?${escapeRegExp(MARKER_END(alias))}\\n?`,
    'g'
  )
  return content.replace(pattern, '\n')
}

async function readConfig(): Promise<string> {
  try {
    return await readFile(getSshConfigPath(), 'utf-8')
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === 'ENOENT') return ''
    throw new SshConfigError(`Failed to read ssh config: ${(error as Error).message}`)
  }
}

async function writeConfig(content: string): Promise<void> {
  await mkdir(getSshDir(), { recursive: true, mode: 0o700 })
  await writeFile(getSshConfigPath(), content, { mode: 0o600 })
}

/**
 * Manages a dedicated, marker-delimited block per profile inside ~/.ssh/config
 * instead of touching the user's default identity (~/.ssh/id_rsa). Profiles
 * coexist: each gets its own Host alias, so activating one never disturbs
 * another's SSH setup.
 */
export class SSHService {
  async ensureConfigBlock(user: GitUser): Promise<void> {
    const current = await readConfig()
    const withoutOldBlock = stripBlock(current, user.sshHostAlias)
    const next = `${withoutOldBlock.trimEnd()}\n\n${buildBlock(user)}\n`.trimStart()
    await writeConfig(next)
  }

  async removeConfigBlock(hostAlias: string): Promise<void> {
    const current = await readConfig()
    const next = stripBlock(current, hostAlias)
    if (next !== current) await writeConfig(next)
  }

  async validateKeyPath(keyPath: string): Promise<{ exists: boolean; readable: boolean }> {
    const resolved = expandHome(keyPath)
    try {
      await access(resolved, constants.F_OK)
    } catch {
      return { exists: false, readable: false }
    }
    try {
      await access(resolved, constants.R_OK)
      return { exists: true, readable: true }
    } catch {
      return { exists: true, readable: false }
    }
  }
}
