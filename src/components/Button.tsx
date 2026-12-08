import type { ButtonHTMLAttributes } from 'react'

type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: 'primary' | 'secondary'
}

const variants = {
  primary: 'h-11 rounded-lg bg-teal-800 text-base font-medium text-white disabled:opacity-60',
  secondary:
    'h-11 rounded-lg border border-stone-300 bg-white text-base font-medium text-stone-800 disabled:opacity-60',
}

export function Button({ variant = 'primary', className, type = 'button', ...props }: ButtonProps) {
  const classes = [variants[variant], className].filter(Boolean).join(' ')

  return <button className={classes} type={type} {...props} />
}
