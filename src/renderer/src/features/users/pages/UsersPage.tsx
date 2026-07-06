import { useState } from 'react'
import type { CreateUserInput, GitUser } from '@shared/types'
import { Button } from '../../../shared/components/Button'
import { Modal } from '../../../shared/components/Modal'
import { useToast } from '../../../shared/components/Toast'
import { useUsers } from '../hooks/useUsers'
import { UserList } from '../components/UserList'
import { CreateUserForm } from '../components/CreateUserForm'

type ModalState = { mode: 'create' } | { mode: 'edit'; user: GitUser } | null
type ActionResult = { ok: true } | { ok: false; error: string }

export function UsersPage(): JSX.Element {
  const { users, activeUserId, gitStatus, loading, error, createUser, updateUser, deleteUser, activateUser } =
    useUsers()
  const { showToast } = useToast()
  const [modalState, setModalState] = useState<ModalState>(null)
  const [deleteTarget, setDeleteTarget] = useState<GitUser | null>(null)

  const handleActivate = async (id: string): Promise<ActionResult> => {
    const result = await activateUser(id)
    if (result.ok) showToast({ type: 'success', message: 'Perfil activado' })
    return result
  }

  const handleConfirmDelete = async (): Promise<void> => {
    if (!deleteTarget) return
    const result = await deleteUser(deleteTarget.id)
    setDeleteTarget(null)
    showToast(
      result.ok
        ? { type: 'success', message: 'Perfil eliminado' }
        : { type: 'error', message: result.error }
    )
  }

  const handleSubmit = async (input: CreateUserInput): Promise<ActionResult> => {
    const isEdit = modalState?.mode === 'edit'
    const result = isEdit ? await updateUser(modalState.user.id, input) : await createUser(input)
    if (result.ok) {
      setModalState(null)
      showToast({ type: 'success', message: isEdit ? 'Perfil actualizado' : 'Perfil creado' })
    }
    return result
  }

  return (
    <div className="mx-auto max-w-2xl p-6">
      <header className="mb-5 flex items-start justify-between">
        <div>
          <h1 className="mb-1 text-xl font-semibold">Perfiles de Git</h1>
          {gitStatus && (
            <p className="text-sm text-neutral-500">
              Identidad del sistema: {gitStatus.name ?? 'sin definir'} &lt;{gitStatus.email ?? 'sin definir'}&gt;
            </p>
          )}
        </div>
        <Button onClick={() => setModalState({ mode: 'create' })}>Nuevo perfil</Button>
      </header>

      {error && <p className="text-xs text-red-600">{error}</p>}

      {loading ? (
        <p>Cargando…</p>
      ) : (
        <UserList
          users={users}
          activeUserId={activeUserId}
          onActivate={handleActivate}
          onEdit={(user) => setModalState({ mode: 'edit', user })}
          onDelete={(id) => setDeleteTarget(users.find((u) => u.id === id) ?? null)}
        />
      )}

      <Modal
        open={modalState !== null}
        title={modalState?.mode === 'edit' ? 'Editar perfil' : 'Nuevo perfil'}
        onClose={() => setModalState(null)}
      >
        {modalState && (
          <CreateUserForm
            key={modalState.mode === 'edit' ? modalState.user.id : 'create'}
            initialValues={modalState.mode === 'edit' ? modalState.user : undefined}
            existingUsers={users}
            onSubmit={handleSubmit}
            onCancel={() => setModalState(null)}
          />
        )}
      </Modal>

      <Modal open={deleteTarget !== null} title="Eliminar perfil" onClose={() => setDeleteTarget(null)}>
        <p className="mb-4 text-sm text-neutral-600 dark:text-neutral-400">
          ¿Eliminar <strong>{deleteTarget?.name}</strong>? Esta acción no se puede deshacer.
        </p>
        <div className="flex justify-end gap-2">
          <Button variant="secondary" onClick={() => setDeleteTarget(null)}>
            Cancelar
          </Button>
          <Button variant="danger" onClick={handleConfirmDelete}>
            Eliminar
          </Button>
        </div>
      </Modal>
    </div>
  )
}
