import { useState, type ChangeEvent } from 'react'
import { Input } from '../../../shared/components/Input'

const MANUAL_OPTION = '__manual__'

export const COMMON_SSH_HOSTS = [
  'github.com',
  'gitlab.com',
  'bitbucket.org',
  'ssh.dev.azure.com',
  'codeberg.org'
]

interface SshHostSelectProps {
  value: string
  onChange: (host: string) => void
}

/** Dropdown of common git hosting SSH hosts; falls back to manual entry for self-hosted servers. */
export function SshHostSelect({ value, onChange }: SshHostSelectProps): JSX.Element {
  const [manualMode, setManualMode] = useState(() => value !== '' && !COMMON_SSH_HOSTS.includes(value))

  if (manualMode) {
    return (
      <div>
        <Input
          label="Host SSH"
          placeholder="git.miempresa.com"
          value={value}
          onChange={(e: ChangeEvent<HTMLInputElement>) => onChange(e.target.value)}
          required
        />
        <button
          type="button"
          className="-mt-2 mb-3 cursor-pointer text-xs text-blue-600 hover:underline"
          onClick={() => setManualMode(false)}
        >
          Elegir un host común
        </button>
      </div>
    )
  }

  const handleChange = (e: ChangeEvent<HTMLSelectElement>): void => {
    if (e.target.value === MANUAL_OPTION) {
      setManualMode(true)
      onChange('')
      return
    }
    onChange(e.target.value)
  }

  return (
    <div className="mb-3 flex flex-col gap-1">
      <label className="text-sm font-semibold">Host SSH</label>
      <select
        value={value}
        onChange={handleChange}
        required
        className="rounded-md border border-neutral-300 bg-white px-2.5 py-2 text-sm text-neutral-900 dark:border-neutral-700 dark:bg-neutral-900 dark:text-neutral-100"
      >
        {COMMON_SSH_HOSTS.map((host) => (
          <option key={host} value={host}>
            {host}
          </option>
        ))}
        <option value={MANUAL_OPTION}>Otro (escribir manualmente)…</option>
      </select>
    </div>
  )
}
