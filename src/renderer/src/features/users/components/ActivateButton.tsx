import { useState } from 'react'
import { Button } from '../../../shared/components/Button'

interface ActivateButtonProps {
  onActivate: () => Promise<{ ok: true } | { ok: false; error: string }>
}

/** Owns its own busy/error state so one profile's activation failure doesn't affect the rest of the list. */
export function ActivateButton({ onActivate }: ActivateButtonProps): JSX.Element {
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const handleClick = async (): Promise<void> => {
    setBusy(true)
    setError(null)
    const result = await onActivate()
    if (!result.ok) setError(result.error)
    setBusy(false)
  }

  return (
    <div className="flex flex-col gap-0.5">
      <Button onClick={handleClick} disabled={busy}>
        {busy ? 'Activating…' : 'Activate'}
      </Button>
      {error && <span className="text-xs text-red-600">{error}</span>}
    </div>
  )
}
