import { RouteNotice } from '../features/auth/components/RouteNotice'

export function HomePage() {
  return (
    <main className="mx-auto flex max-w-5xl flex-col gap-4 px-4 py-10">
      <RouteNotice />
      <p className="text-sm font-medium uppercase tracking-wider text-teal-800">Retail</p>
      <h1 className="mt-3 text-4xl font-semibold tracking-tight">Tienda Patagonix</h1>
      <p className="mt-4 max-w-xl text-lg leading-relaxed text-stone-600">
        Un escaparate para mirar productos desde el celular. Si ya tenés cuenta, ingresá para
        guardar tu visita.
      </p>
    </main>
  )
}
