import { appendFileSync } from 'fs'
import { getLogFilePath } from '../utils/paths'

type Level = 'info' | 'warn' | 'error'

function write(level: Level, message: string, meta?: unknown): void {
  const line = `[${new Date().toISOString()}] [${level.toUpperCase()}] ${message}${
    meta !== undefined ? ' ' + JSON.stringify(meta) : ''
  }\n`

  if (level === 'error') console.error(line.trim())
  else console.log(line.trim())

  try {
    appendFileSync(getLogFilePath(), line)
  } catch {
    // Logging must never crash the app; if the log file is unwritable, we've
    // already surfaced the message on the console above.
  }
}

export const logger = {
  info: (message: string, meta?: unknown) => write('info', message, meta),
  warn: (message: string, meta?: unknown) => write('warn', message, meta),
  error: (message: string, meta?: unknown) => write('error', message, meta)
}
