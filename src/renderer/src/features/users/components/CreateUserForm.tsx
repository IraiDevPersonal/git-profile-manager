import { useState, type ChangeEvent, type FormEvent } from 'react'
import type { CreateUserInput, GitUser } from '@shared/types'
import { Button } from '../../../components/ui/button'
import { Input } from '../../../components/ui/input'
import { Label } from '../../../components/ui/label'
import { SshKeySelect } from './SshKeySelect'
import { SshHostSelect } from './SshHostSelect'

const EMPTY_FORM: CreateUserInput = {
  name: '',
  email: '',
  sshKeyPath: '',
  sshHostName: 'github.com',
  sshHostAlias: ''
}

interface CreateUserFormProps {
  initialValues?: GitUser
  existingUsers: GitUser[]
  onSubmit: (input: CreateUserInput) => Promise<{ ok: true } | { ok: false; error: string }>
  onCancel: () => void
}

/** Handles both create and edit — the shape of the form never changes, only what happens on submit. */
export function CreateUserForm({
  initialValues,
  existingUsers,
  onSubmit,
  onCancel
}: CreateUserFormProps): JSX.Element {
  const [form, setForm] = useState<CreateUserInput>(initialValues ?? EMPTY_FORM)
  const [error, setError] = useState<string | null>(null)
  const [submitting, setSubmitting] = useState(false)

  const usedKeyPaths = new Map(
    existingUsers.filter((u) => u.id !== initialValues?.id).map((u) => [u.sshKeyPath, u.name])
  )

  const update =
    (key: keyof CreateUserInput) =>
    (e: ChangeEvent<HTMLInputElement>): void =>
      setForm((f) => ({ ...f, [key]: e.target.value }))

  const handleSubmit = async (e: FormEvent): Promise<void> => {
    e.preventDefault()
    setSubmitting(true)
    setError(null)
    const result = await onSubmit(form)
    setSubmitting(false)
    if (!result.ok) setError(result.error)
  }

  return (
    <form onSubmit={handleSubmit}>
      <div className="mb-3 flex flex-col gap-1.5">
        <Label htmlFor="profile-name">Nombre</Label>
        <Input id="profile-name" value={form.name} onChange={update('name')} required />
      </div>
      <div className="mb-3 flex flex-col gap-1.5">
        <Label htmlFor="profile-email">Correo electrónico</Label>
        <Input id="profile-email" type="email" value={form.email} onChange={update('email')} required />
      </div>
      <SshKeySelect
        value={form.sshKeyPath}
        onChange={(path) => setForm((f) => ({ ...f, sshKeyPath: path }))}
        usedBy={usedKeyPaths}
      />
      <SshHostSelect
        value={form.sshHostName}
        onChange={(host) => setForm((f) => ({ ...f, sshHostName: host }))}
      />
      <div className="mb-3 flex flex-col gap-1.5">
        <Label htmlFor="profile-alias">Alias del host SSH</Label>
        <Input
          id="profile-alias"
          placeholder="github.com-work"
          value={form.sshHostAlias}
          onChange={update('sshHostAlias')}
          required
        />
      </div>
      {error && <p className="text-xs text-destructive">{error}</p>}
      <div className="mt-4 flex justify-end gap-2">
        <Button type="button" variant="outline" onClick={onCancel}>
          Cancelar
        </Button>
        <Button type="submit" disabled={submitting}>
          {submitting ? 'Guardando…' : 'Guardar'}
        </Button>
      </div>
    </form>
  )
}
