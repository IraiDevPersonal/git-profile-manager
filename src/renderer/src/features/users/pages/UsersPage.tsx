import { useState } from 'react'
import type { CreateUserInput, GitUser } from '@shared/types'
import { Button } from '../../../shared/components/Button'
import { Modal } from '../../../shared/components/Modal'
import { useUsers } from '../hooks/useUsers'
import { UserList } from '../components/UserList'
import { CreateUserForm } from '../components/CreateUserForm'

type ModalState = { mode: 'create' } | { mode: 'edit'; user: GitUser } | null

export function UsersPage(): JSX.Element {
  const { users, activeUserId, gitStatus, loading, error, createUser, updateUser, deleteUser, activateUser } =
    useUsers()
  const [modalState, setModalState] = useState<ModalState>(null)

  const handleDelete = async (id: string): Promise<void> => {
    if (!window.confirm('Delete this profile? This cannot be undone.')) return
    const result = await deleteUser(id)
    if (!result.ok) window.alert(result.error)
  }

  const handleSubmit = async (
    input: CreateUserInput
  ): Promise<{ ok: true } | { ok: false; error: string }> => {
    const result =
      modalState?.mode === 'edit' ? await updateUser(modalState.user.id, input) : await createUser(input)
    if (result.ok) setModalState(null)
    return result
  }

  return (
    <div className="mx-auto max-w-2xl p-6">
      <header className="mb-5 flex items-start justify-between">
        <div>
          <h1 className="mb-1 text-xl font-semibold">Git profiles</h1>
          {gitStatus && (
            <p className="text-sm text-neutral-500">
              System identity: {gitStatus.name ?? 'unset'} &lt;{gitStatus.email ?? 'unset'}&gt;
            </p>
          )}
        </div>
        <Button onClick={() => setModalState({ mode: 'create' })}>New profile</Button>
      </header>

      {error && <p className="text-xs text-red-600">{error}</p>}

      {loading ? (
        <p>Loading…</p>
      ) : (
        <UserList
          users={users}
          activeUserId={activeUserId}
          onActivate={activateUser}
          onEdit={(user) => setModalState({ mode: 'edit', user })}
          onDelete={handleDelete}
        />
      )}

      <Modal
        open={modalState !== null}
        title={modalState?.mode === 'edit' ? 'Edit profile' : 'New profile'}
        onClose={() => setModalState(null)}
      >
        {modalState && (
          <CreateUserForm
            key={modalState.mode === 'edit' ? modalState.user.id : 'create'}
            initialValues={modalState.mode === 'edit' ? modalState.user : undefined}
            onSubmit={handleSubmit}
            onCancel={() => setModalState(null)}
          />
        )}
      </Modal>
    </div>
  )
}
