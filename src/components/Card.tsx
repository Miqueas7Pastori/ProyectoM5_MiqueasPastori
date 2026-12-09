import type { ReactNode } from 'react'

export const cardClass = 'overflow-hidden rounded-xl bg-surface transition duration-200 hover:bg-surface-2'

type CardProps = {
  as?: 'li' | 'article' | 'div'
  children: ReactNode
  className?: string
}

export function Card({ as = 'div', children, className }: CardProps) {
  const classes = [cardClass, className].filter(Boolean).join(' ')

  if (as === 'li') {
    return <li className={classes}>{children}</li>
  }

  if (as === 'article') {
    return <article className={classes}>{children}</article>
  }

  return <div className={classes}>{children}</div>
}
