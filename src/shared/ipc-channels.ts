export const IpcChannels = {
  UsersList: 'users:list',
  UsersCreate: 'users:create',
  UsersUpdate: 'users:update',
  UsersDelete: 'users:delete',
  UsersActivate: 'users:activate',
  GitGetStatus: 'git:get-status'
} as const

export type IpcChannel = (typeof IpcChannels)[keyof typeof IpcChannels]
