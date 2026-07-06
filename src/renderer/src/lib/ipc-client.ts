import { IpcChannels, type IpcChannel } from '@shared/ipc-channels'
import type {
  ActivationResult,
  CreateUserInput,
  GitStatus,
  GitUser,
  SshKeyInfo,
  UpdateUserInput,
  UsersListResult
} from '@shared/types'

function invoke<T>(channel: IpcChannel, ...args: unknown[]): Promise<T> {
  return window.api.invoke(channel, ...args) as Promise<T>
}

/** Centralizes every IPC call so components never talk to `window.api` directly. */
export const ipcClient = {
  listUsers: (): Promise<UsersListResult> => invoke(IpcChannels.UsersList),
  createUser: (input: CreateUserInput): Promise<GitUser> => invoke(IpcChannels.UsersCreate, input),
  updateUser: (id: string, updates: UpdateUserInput): Promise<GitUser> =>
    invoke(IpcChannels.UsersUpdate, id, updates),
  deleteUser: (id: string): Promise<void> => invoke(IpcChannels.UsersDelete, id),
  activateUser: (id: string): Promise<ActivationResult> => invoke(IpcChannels.UsersActivate, id),
  getGitStatus: (): Promise<GitStatus> => invoke(IpcChannels.GitGetStatus),
  listSshKeys: (): Promise<SshKeyInfo[]> => invoke(IpcChannels.SshListKeys)
}
