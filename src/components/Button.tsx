import type { ButtonHTMLAttributes } from 'react'

type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: 'primary' | 'secondary'
}

const variants = {
  primary: 'h-11 rounded-lg bg-cta text-base font-medium text-cta-ink disabled:opacity-60',
  secondary:
    'h-11 rounded-lg border border-line bg-surface text-base font-medium text-ink disabled:opacity-60',
}

export function Button({ variant = 'primary', className, type = 'button', ...props }: ButtonProps) {
  const classes = [variants[variant], className].filter(Boolean).join(' ')

  return <button className={classes} type={type} {...props} />
}
