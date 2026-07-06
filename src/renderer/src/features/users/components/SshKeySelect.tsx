import { useEffect, useState, type ChangeEvent } from 'react'
import type { SshKeyInfo } from '@shared/types'
import { ipcClient } from '../../../lib/ipc-client'
import { Input } from '../../../shared/components/Input'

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
      <div className="mb-3 flex flex-col gap-1">
        <label className="text-sm font-semibold">Key SSH</label>
        <p className="text-sm text-neutral-500">Buscando keys en ~/.ssh…</p>
      </div>
    )
  }

  if (manualMode) {
    return (
      <div>
        <Input
          label="Ruta de la key SSH"
          placeholder="~/.ssh/id_ed25519_work"
          value={value}
          onChange={(e: ChangeEvent<HTMLInputElement>) => onChange(e.target.value)}
          required
        />
        {keys.length > 0 && (
          <button
            type="button"
            className="-mt-2 mb-3 cursor-pointer text-xs text-blue-600 hover:underline"
            onClick={() => setManualMode(false)}
          >
            Elegir de las keys detectadas
          </button>
        )}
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
      <label className="text-sm font-semibold">Key SSH</label>
      <select
        value={value}
        onChange={handleChange}
        required
        className="rounded-md border border-neutral-300 bg-white px-2.5 py-2 text-sm text-neutral-900 dark:border-neutral-700 dark:bg-neutral-900 dark:text-neutral-100"
      >
        <option value="" disabled>
          {keys.length > 0 ? 'Selecciona una key…' : 'No se encontraron keys en ~/.ssh'}
        </option>
        {keys.map((key) => {
          const owner = usedBy.get(key.path)
          return (
            <option key={key.path} value={key.path} disabled={Boolean(owner)}>
              {key.name}
              {owner ? ` — en uso por ${owner}` : ''}
            </option>
          )
        })}
        <option value={MANUAL_OPTION}>Ingresar ruta manualmente…</option>
      </select>
    </div>
  )
}
