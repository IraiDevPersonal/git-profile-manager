import { useState, type ChangeEvent } from 'react'
import { Button } from '../../../components/ui/button'
import { Input } from '../../../components/ui/input'
import { Label } from '../../../components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../../../components/ui/select'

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
      <div className="mb-3 flex flex-col gap-1.5">
        <Label htmlFor="ssh-host-manual">Host SSH</Label>
        <Input
          id="ssh-host-manual"
          placeholder="git.miempresa.com"
          value={value}
          onChange={(e: ChangeEvent<HTMLInputElement>) => onChange(e.target.value)}
          required
        />
        <Button
          type="button"
          variant="link"
          className="h-auto w-fit p-0 text-xs"
          onClick={() => setManualMode(false)}
        >
          Elegir un host común
        </Button>
      </div>
    )
  }

  const handleChange = (next: string): void => {
    if (next === MANUAL_OPTION) {
      setManualMode(true)
      onChange('')
      return
    }
    onChange(next)
  }

  return (
    <div className="mb-3 flex flex-col gap-1.5">
      <Label>Host SSH</Label>
      <Select value={value || undefined} onValueChange={handleChange}>
        <SelectTrigger className="w-full">
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          {COMMON_SSH_HOSTS.map((host) => (
            <SelectItem key={host} value={host}>
              {host}
            </SelectItem>
          ))}
          <SelectItem value={MANUAL_OPTION}>Otro (escribir manualmente)…</SelectItem>
        </SelectContent>
      </Select>
    </div>
  )
}
