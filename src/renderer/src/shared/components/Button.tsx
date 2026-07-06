import type { ButtonHTMLAttributes } from 'react'

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'danger'
}

const VARIANT_CLASSES: Record<NonNullable<ButtonProps['variant']>, string> = {
  primary: 'border-transparent bg-blue-600 text-white hover:bg-blue-700',
  secondary:
    'border-neutral-300 bg-transparent text-neutral-900 hover:bg-neutral-100 dark:border-neutral-700 dark:text-neutral-100 dark:hover:bg-neutral-800',
  danger: 'border-red-600 bg-transparent text-red-600 hover:bg-red-600 hover:text-white'
}

export function Button({ variant = 'primary', className, ...props }: ButtonProps): JSX.Element {
  const classes = [
    'cursor-pointer rounded-md border px-3.5 py-1.5 text-sm transition-colors disabled:cursor-not-allowed disabled:opacity-60',
    VARIANT_CLASSES[variant],
    className
  ]
    .filter(Boolean)
    .join(' ')

  return <button className={classes} {...props} />
}
