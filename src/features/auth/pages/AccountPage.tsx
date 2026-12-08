import { Link } from 'react-router-dom'

export function AccountPage() {
  return (
    <main className="mx-auto flex w-full max-w-md flex-col px-4 py-8">
      <h1 className="text-3xl font-semibold tracking-tight">Tu cuenta</h1>
      <p className="mt-2 text-base leading-relaxed text-stone-600">
        Esta pantalla es solo para quien tiene sesión.
      </p>
      <Link className="mt-6 inline-flex h-11 items-center text-base font-medium text-teal-800" to="/ordenes">
        Mis órdenes
      </Link>
    </main>
  )
}
