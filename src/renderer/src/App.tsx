import { useEffect, useState } from 'react'
import { ipcClient } from './lib/ipc-client'
import type { GitStatus, UsersListResult } from '@shared/types'

/**
 * Phase 1 smoke test: proves renderer -> preload -> main -> SQLite/git works
 * end to end. Real CRUD UI (UsersPage, forms, etc.) lands in a later phase.
 */
export function App(): JSX.Element {
  const [usersResult, setUsersResult] = useState<UsersListResult | null>(null)
  const [gitStatus, setGitStatus] = useState<GitStatus | null>(null)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    Promise.all([ipcClient.listUsers(), ipcClient.getGitStatus()])
      .then(([users, status]) => {
        setUsersResult(users)
        setGitStatus(status)
      })
      .catch((err: Error) => setError(err.message))
  }, [])

  return (
    <div style={{ fontFamily: 'system-ui', padding: 24 }}>
      <h1>Git Config Manager</h1>
      {error && <p style={{ color: 'crimson' }}>Error: {error}</p>}
      {!error && !usersResult && <p>Loading…</p>}
      {usersResult && (
        <>
          <p>Profiles stored: {usersResult.users.length}</p>
          <p>Active profile id: {usersResult.activeUserId ?? 'none'}</p>
        </>
      )}
      {gitStatus && (
        <p>
          Current global git identity: {gitStatus.name ?? 'unset'} &lt;{gitStatus.email ?? 'unset'}&gt;
        </p>
      )}
    </div>
  )
}
