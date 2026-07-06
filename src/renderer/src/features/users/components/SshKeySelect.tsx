import { useEffect, useState, type ChangeEvent } from 'react'
import type { SshKeyInfo } from '@shared/types'
import { ipcClient } from '../../../lib/ipc-client'
import { Button } from '../../../components/ui/button'
import { Input } from '../../../components/ui/input'
import { Label } from '../../../components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../../../components/ui/select'

const MANUAL_OPTION = '__manual__'

interface SshKeySelectProps {
  value: string
  onChange: (path: string) => void
  /** Key path -> name of the profile already using it (excluding the profile being edited, if any). */
  usedBy: Map<string, string>
}

/** Discovers keys under ~/.ssh and offers them as a dropdown; falls back to free text entry. */
export function SshKeySelect({ value, onChange, usedBy }: SshKeySelectProps): JSX.Element {
  const [keys, setKeys] = useState<SshKeyInfo[] | null>(null)
  const [manualMode, setManualMode] = useState(false)

  useEffect(() => {
    ipcClient
      .listSshKeys()
      .then(setKeys)
      .catch(() => setKeys([]))
  }, [])

  useEffect(() => {
    if (keys && value && !manualMode && !keys.some((k) => k.path === value)) {
      setManualMode(true)
    }
  }, [keys, value, manualMode])

  if (keys === null) {
    return (
      <div className="mb-3 flex flex-col gap-1.5">
        <Label>Key SSH</Label>
        <p className="text-sm text-muted-foreground">Buscando keys en ~/.ssh…</p>
      </div>
    )
  }

  if (manualMode) {
    return (
      <div className="mb-3 flex flex-col gap-1.5">
        <Label htmlFor="ssh-key-manual">Ruta de la key SSH</Label>
        <Input
          id="ssh-key-manual"
          placeholder="~/.ssh/id_ed25519_work"
          value={value}
          onChange={(e: ChangeEvent<HTMLInputElement>) => onChange(e.target.value)}
          required
        />
        {keys.length > 0 && (
          <Button
            type="button"
            variant="link"
            className="h-auto w-fit p-0 text-xs"
            onClick={() => setManualMode(false)}
          >
            Elegir de las keys detectadas
          </Button>
        )}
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
      <Label>Key SSH</Label>
      <Select value={value || undefined} onValueChange={handleChange}>
        <SelectTrigger className="w-full">
          <SelectValue
            placeholder={keys.length > 0 ? 'Selecciona una key…' : 'No se encontraron keys en ~/.ssh'}
          />
        </SelectTrigger>
        <SelectContent>
          {keys.map((key) => {
            const owner = usedBy.get(key.path)
            return (
              <SelectItem key={key.path} value={key.path} disabled={Boolean(owner)}>
                {key.name}
                {owner ? ` — en uso por ${owner}` : ''}
              </SelectItem>
            )
          })}
          <SelectItem value={MANUAL_OPTION}>Ingresar ruta manualmente…</SelectItem>
        </SelectContent>
      </Select>
    </div>
  )
}
