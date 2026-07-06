export interface GitUser {
  id: string
  name: string
  email: string
  sshKeyPath: string
  /** Real host to connect to, e.g. "github.com". */
  sshHostName: string
  /** Alias used in remote URLs (git@<alias>:org/repo.git) so profiles never collide. */
  sshHostAlias: string
  createdAt: string
  updatedAt: string
}

export type CreateUserInput = Omit<GitUser, 'id' | 'createdAt' | 'updatedAt'>
export type UpdateUserInput = Partial<CreateUserInput>

export interface GitStatus {
  name: string | null
  email: string | null
}

export interface ActivationResult {
  activeUserId: string
}

export interface UsersListResult {
  users: GitUser[]
  activeUserId: string | null
}

export interface AppError {
  code: string
  message: string
}

export interface SshKeyInfo {
  path: string
  name: string
}
