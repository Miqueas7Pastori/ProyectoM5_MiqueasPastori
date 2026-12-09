import { useState } from 'react'

type Theme = 'light' | 'dark'

function currentTheme(): Theme {
  return document.documentElement.classList.contains('dark') ? 'dark' : 'light'
}

export function ThemeToggle() {
  const [theme, setTheme] = useState<Theme>(currentTheme)

  function toggle() {
    const next: Theme = theme === 'dark' ? 'light' : 'dark'
    document.documentElement.classList.toggle('dark', next === 'dark')
    localStorage.setItem('patagonix.theme', next)
    setTheme(next)
  }

  const dark = theme === 'dark'

  return (
    <button
      aria-pressed={dark}
      className="inline-flex h-11 items-center rounded-full border border-line px-4 text-sm font-medium text-ink"
      onClick={toggle}
      type="button"
    >
      {dark ? 'Modo claro' : 'Modo oscuro'}
    </button>
  )
}
