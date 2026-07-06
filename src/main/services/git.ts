import { execFile } from 'child_process'
import type { GitStatus, GitUser } from '@shared/types'
import { GitCommandError } from '../utils/errors'

/**
 * Always invoked with an argv array (never a shell string) so user-supplied
 * name/email can never be interpreted as shell syntax.
 */
function runGit(args: string[]): Promise<{ stdout: string; code: number }> {
  return new Promise((resolve, reject) => {
    execFile('git', args, (error, stdout) => {
      if (error && typeof (error as NodeJS.ErrnoException).code !== 'number') {
        // Spawn-level failure (e.g. git binary not found), not a git exit code.
        reject(new GitCommandError(`No se pudo ejecutar git: ${error.message}`))
        return
      }
      const code = error ? ((error as { code?: number }).code ?? 1) : 0
      resolve({ stdout: stdout.trim(), code })
    })
  })
}

export class GitService {
  async activate(user: GitUser): Promise<void> {
    const nameResult = await runGit(['config', '--global', 'user.name', user.name])
    if (nameResult.code !== 0) {
      throw new GitCommandError(`No se pudo configurar user.name como "${user.name}"`)
    }

    const emailResult = await runGit(['config', '--global', 'user.email', user.email])
    if (emailResult.code !== 0) {
      throw new GitCommandError(`No se pudo configurar user.email como "${user.email}"`)
    }
  }

  async getStatus(): Promise<GitStatus> {
    const [name, email] = await Promise.all([
      runGit(['config', '--global', 'user.name']),
      runGit(['config', '--global', 'user.email'])
    ])

    return {
      // Exit code 1 means the key is simply unset, not an error.
      name: name.code === 0 ? name.stdout : null,
      email: email.code === 0 ? email.stdout : null
    }
  }
}
