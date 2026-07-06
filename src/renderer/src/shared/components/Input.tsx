import type { InputHTMLAttributes } from 'react'

interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label: string
}

export function Input({ label, id, name, className, ...props }: InputProps): JSX.Element {
  const inputId = id ?? name
  const classes = [
    'rounded-md border border-neutral-300 bg-white px-2.5 py-2 text-sm text-neutral-900 dark:border-neutral-700 dark:bg-neutral-900 dark:text-neutral-100',
    className
  ]
    .filter(Boolean)
    .join(' ')

  return (
    <div className="mb-3 flex flex-col gap-1">
      <label htmlFor={inputId} className="text-sm font-semibold">
        {label}
      </label>
      <input id={inputId} name={name} className={classes} {...props} />
    </div>
  )
}
