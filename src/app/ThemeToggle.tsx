import { useEffect, useState } from 'react'

type Theme = 'light' | 'dark'

const themeEvent = 'patagonix-theme'

function currentTheme(): Theme {
  return document.documentElement.classList.contains('dark') ? 'dark' : 'light'
}

function Sun() {
  return (
    <svg aria-hidden="true" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.8" viewBox="0 0 24 24">
      <circle cx="12" cy="12" r="3.5" />
      <path d="M12 3v2.5M12 18.5V21M3 12h2.5M18.5 12H21M5.6 5.6l1.8 1.8M16.6 16.6l1.8 1.8M18.4 5.6l-1.8 1.8M7.4 16.6l-1.8 1.8" strokeLinecap="round" />
    </svg>
  )
}

function Moon() {
  return (
    <svg aria-hidden="true" className="h-4 w-4" fill="currentColor" viewBox="0 0 24 24">
      <path d="M15.5 2.5a9 9 0 1 0 6 14.2A8 8 0 0 1 15.5 2.5Z" />
    </svg>
  )
}

export function ThemeToggle() {
  const [theme, setTheme] = useState<Theme>(currentTheme)
  const dark = theme === 'dark'

  useEffect(() => {
    function sync() {
      setTheme(currentTheme())
    }

    window.addEventListener(themeEvent, sync)
    return () => window.removeEventListener(themeEvent, sync)
  }, [])

  function toggle() {
    const next: Theme = theme === 'dark' ? 'light' : 'dark'
    document.documentElement.classList.toggle('dark', next === 'dark')
    localStorage.setItem('patagonix.theme', next)
    setTheme(next)
    window.dispatchEvent(new Event(themeEvent))
  }

  return (
    <button
      aria-label={dark ? 'Modo claro' : 'Modo oscuro'}
      aria-pressed={dark}
      className="relative h-10 w-20 shrink-0 rounded-full border border-line bg-surface-2"
      onClick={toggle}
      type="button"
    >
      <span
        className={`absolute top-1 left-1 flex h-8 w-8 items-center justify-center rounded-full bg-cta text-cta-ink transition-transform duration-200 ${
          dark ? 'translate-x-9' : 'translate-x-0'
        }`}
      >
        {dark ? <Moon /> : <Sun />}
      </span>
    </button>
  )
}
