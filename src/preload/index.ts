import { contextBridge, ipcRenderer } from 'electron'
import { IpcChannels, type IpcChannel } from '../shared/ipc-channels'

const allowedChannels = new Set<string>(Object.values(IpcChannels))

const api = {
  invoke(channel: IpcChannel, ...args: unknown[]): Promise<unknown> {
    if (!allowedChannels.has(channel)) {
      return Promise.reject(new Error(`Blocked IPC channel: ${channel}`))
    }
    return ipcRenderer.invoke(channel, ...args)
  }
}

contextBridge.exposeInMainWorld('api', api)

export type Api = typeof api
