import { useState, type ChangeEvent, type FormEvent } from 'react'
import type { CreateUserInput, GitUser } from '@shared/types'
import { Button } from '../../../shared/components/Button'
import { Input } from '../../../shared/components/Input'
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
      <Input label="Nombre" value={form.name} onChange={update('name')} required />
      <Input
        label="Correo electrónico"
        type="email"
        value={form.email}
        onChange={update('email')}
        required
      />
      <SshKeySelect
        value={form.sshKeyPath}
        onChange={(path) => setForm((f) => ({ ...f, sshKeyPath: path }))}
        usedBy={usedKeyPaths}
      />
      <SshHostSelect
        value={form.sshHostName}
        onChange={(host) => setForm((f) => ({ ...f, sshHostName: host }))}
      />
      <Input
        label="Alias del host SSH"
        placeholder="github.com-work"
        value={form.sshHostAlias}
        onChange={update('sshHostAlias')}
        required
      />
      {error && <p className="text-xs text-red-600">{error}</p>}
      <div className="mt-4 flex justify-end gap-2">
        <Button type="button" variant="secondary" onClick={onCancel}>
          Cancelar
        </Button>
        <Button type="submit" disabled={submitting}>
          {submitting ? 'Guardando…' : 'Guardar'}
        </Button>
      </div>
    </form>
  )
}
