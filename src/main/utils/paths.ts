import { app } from 'electron'
import { join } from 'path'
import { homedir } from 'os'

export function getUserDataDir(): string {
  return app.getPath('userData')
}

export function getDatabasePath(): string {
  return join(getUserDataDir(), 'config.db')
}

export function getLogFilePath(): string {
  return join(getUserDataDir(), 'app.log')
}

export function getSshConfigPath(): string {
  return join(homedir(), '.ssh', 'config')
}

export function getSshDir(): string {
  return join(homedir(), '.ssh')
}

export function expandHome(path: string): string {
  if (path === '~') return homedir()
  if (path.startsWith('~/')) return join(homedir(), path.slice(2))
  return path
}
