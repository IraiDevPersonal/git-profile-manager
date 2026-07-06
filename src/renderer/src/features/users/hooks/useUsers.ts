import { useCallback, useEffect, useState } from 'react'
import { ipcClient } from '../../../lib/ipc-client'
import type { CreateUserInput, GitStatus, GitUser, UpdateUserInput } from '@shared/types'

type ActionResult = { ok: true } | { ok: false; error: string }

async function run(action: () => Promise<unknown>): Promise<ActionResult> {
  try {
    await action()
    return { ok: true }
  } catch (err) {
    return { ok: false, error: (err as Error).message }
  }
}

export function useUsers() {
  const [users, setUsers] = useState<GitUser[]>([])
  const [activeUserId, setActiveUserId] = useState<string | null>(null)
  const [gitStatus, setGitStatus] = useState<GitStatus | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const refresh = useCallback(async () => {
    setLoading(true)
    try {
      const [usersResult, status] = await Promise.all([ipcClient.listUsers(), ipcClient.getGitStatus()])
      setUsers(usersResult.users)
      setActiveUserId(usersResult.activeUserId)
      setGitStatus(status)
      setError(null)
    } catch (err) {
      setError((err as Error).message)
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    refresh()
  }, [refresh])

  const createUser = useCallback(
    async (input: CreateUserInput): Promise<ActionResult> => {
      const result = await run(() => ipcClient.createUser(input))
      if (result.ok) await refresh()
      return result
    },
    [refresh]
  )

  const updateUser = useCallback(
    async (id: string, updates: UpdateUserInput): Promise<ActionResult> => {
      const result = await run(() => ipcClient.updateUser(id, updates))
      if (result.ok) await refresh()
      return result
    },
    [refresh]
  )

  const deleteUser = useCallback(
    async (id: string): Promise<ActionResult> => {
      const result = await run(() => ipcClient.deleteUser(id))
      if (result.ok) await refresh()
      return result
    },
    [refresh]
  )

  const activateUser = useCallback(
    async (id: string): Promise<ActionResult> => {
      const result = await run(() => ipcClient.activateUser(id))
      if (result.ok) await refresh()
      return result
    },
    [refresh]
  )

  return { users, activeUserId, gitStatus, loading, error, createUser, updateUser, deleteUser, activateUser }
}
