import { KeyRound, Link2 } from 'lucide-react'
import type { GitUser } from '@shared/types'
import { Button } from '../../../components/ui/button'
import { Badge } from '../../../components/ui/badge'
import { Card } from '../../../components/ui/card'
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
    <li>
      <Card
        className={`flex-row items-center justify-between gap-4 p-4 ${isActive ? 'border-success' : ''}`}
      >
        <div className="flex min-w-0 flex-col gap-1">
          <div className="flex items-center gap-2">
            <span className="font-semibold">{user.name}</span>
            {isActive && (
              <Badge variant="outline" className="gap-1.5 border-success text-success">
                <span className="size-1.5 rounded-full bg-success" />
                Activo
              </Badge>
            )}
          </div>
          <span className="text-sm text-muted-foreground">{user.email}</span>
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted-foreground">
            <span className="flex items-center gap-1">
              <KeyRound className="size-3 shrink-0" />
              <span className="break-all">{user.sshKeyPath}</span>
            </span>
            <span className="flex items-center gap-1">
              <Link2 className="size-3 shrink-0" />
              {user.sshHostAlias}
            </span>
          </div>
        </div>
        <div className="flex flex-shrink-0 items-center gap-2">
          {!isActive && <ActivateButton onActivate={onActivate} />}
          <Button variant="outline" size="sm" onClick={onEdit}>
            Editar
          </Button>
          <Button variant="destructive" size="sm" onClick={onDelete}>
            Eliminar
          </Button>
        </div>
      </Card>
    </li>
  )
}
