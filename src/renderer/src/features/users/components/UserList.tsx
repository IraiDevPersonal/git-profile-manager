import type { GitUser } from '@shared/types'
import { UserCard } from './UserCard'

interface UserListProps {
  users: GitUser[]
  activeUserId: string | null
  onActivate: (id: string) => Promise<{ ok: true } | { ok: false; error: string }>
  onEdit: (user: GitUser) => void
  onDelete: (id: string) => void
}

export function UserList({ users, activeUserId, onActivate, onEdit, onDelete }: UserListProps): JSX.Element {
  if (users.length === 0) {
    return <p className="py-8 text-center text-muted-foreground">Aún no hay perfiles. Crea uno para empezar.</p>
  }

  return (
    <ul className="flex flex-col gap-3">
      {users.map((user) => (
        <UserCard
          key={user.id}
          user={user}
          isActive={user.id === activeUserId}
          onActivate={() => onActivate(user.id)}
          onEdit={() => onEdit(user)}
          onDelete={() => onDelete(user.id)}
        />
      ))}
    </ul>
  )
}
