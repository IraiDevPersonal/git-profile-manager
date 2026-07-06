import { useState, type ChangeEvent, type FormEvent } from 'react'
import type { CreateUserInput, GitUser } from '@shared/types'
import { Button } from '../../../shared/components/Button'
import { Input } from '../../../shared/components/Input'

const EMPTY_FORM: CreateUserInput = {
  name: '',
  email: '',
  sshKeyPath: '',
  sshHostName: '',
  sshHostAlias: ''
}

interface CreateUserFormProps {
  initialValues?: GitUser
  onSubmit: (input: CreateUserInput) => Promise<{ ok: true } | { ok: false; error: string }>
  onCancel: () => void
}

/** Handles both create and edit — the shape of the form never changes, only what happens on submit. */
export function CreateUserForm({ initialValues, onSubmit, onCancel }: CreateUserFormProps): JSX.Element {
  const [form, setForm] = useState<CreateUserInput>(initialValues ?? EMPTY_FORM)
  const [error, setError] = useState<string | null>(null)
  const [submitting, setSubmitting] = useState(false)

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
    <form onSubmit={handleSubmit} className="user-form">
      <Input label="Name" value={form.name} onChange={update('name')} required />
      <Input label="Email" type="email" value={form.email} onChange={update('email')} required />
      <Input
        label="SSH key path"
        placeholder="~/.ssh/id_ed25519_work"
        value={form.sshKeyPath}
        onChange={update('sshKeyPath')}
        required
      />
      <Input
        label="SSH host"
        placeholder="github.com"
        value={form.sshHostName}
        onChange={update('sshHostName')}
        required
      />
      <Input
        label="SSH host alias"
        placeholder="github.com-work"
        value={form.sshHostAlias}
        onChange={update('sshHostAlias')}
        required
      />
      {error && <p className="form-error">{error}</p>}
      <div className="user-form__actions">
        <Button type="button" variant="secondary" onClick={onCancel}>
          Cancel
        </Button>
        <Button type="submit" disabled={submitting}>
          {submitting ? 'Saving…' : 'Save'}
        </Button>
      </div>
    </form>
  )
}
