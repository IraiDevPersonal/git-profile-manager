import type { GitUser } from '@shared/types'
import { Button } from '../../../shared/components/Button'
import { ActivateButton } from './ActivateButton'

interface UserCardProps {
  user: GitUser
  isActive: boolean
  onActivate: () => Promise<{ ok: true } | { ok: false; error: string }>
  onEdit: () => void
  onDelete: () => void
}

export function UserCard({ user, isActive, onActivate, onEdit, onDelete }: UserCardProps): JSX.Element {
  const borderClass = isActive ? 'border-green-600' : 'border-neutral-300 dark:border-neutral-700'

  return (
    <li className={`flex items-center justify-between gap-4 rounded-lg border p-3 ${borderClass}`}>
      <div className="flex min-w-0 flex-col gap-0.5">
        <strong>{user.name}</strong>
        <span>{user.email}</span>
        <code className="break-words text-xs text-neutral-500">
          {user.sshHostAlias} → {user.sshKeyPath}
        </code>
      </div>
      <div className="flex flex-shrink-0 items-center gap-2">
        {isActive ? (
          <span className="rounded-full border border-green-600 px-2.5 py-0.5 text-xs font-semibold text-green-600">
            Activo
          </span>
        ) : (
          <ActivateButton onActivate={onActivate} />
        )}
        <Button variant="secondary" onClick={onEdit}>
          Editar
        </Button>
        <Button variant="danger" onClick={onDelete}>
          Eliminar
        </Button>
      </div>
    </li>
  )
}
