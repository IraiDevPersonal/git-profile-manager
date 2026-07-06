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
  return (
    <li className={`user-card${isActive ? ' user-card--active' : ''}`}>
      <div className="user-card__info">
        <strong>{user.name}</strong>
        <span>{user.email}</span>
        <code>
          {user.sshHostAlias} → {user.sshKeyPath}
        </code>
      </div>
      <div className="user-card__actions">
        {isActive ? <span className="badge">Active</span> : <ActivateButton onActivate={onActivate} />}
        <Button variant="secondary" onClick={onEdit}>
          Edit
        </Button>
        <Button variant="danger" onClick={onDelete}>
          Delete
        </Button>
      </div>
    </li>
  )
}
