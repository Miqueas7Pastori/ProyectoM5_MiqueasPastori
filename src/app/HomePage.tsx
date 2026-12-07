export function HomePage() {
  return (
    <div className="min-h-dvh bg-stone-50 text-stone-900">
      <header className="border-b border-stone-200 bg-white">
        <div className="mx-auto flex max-w-5xl items-center justify-between gap-3 px-4 py-4">
          <p className="text-sm font-semibold tracking-wide text-stone-500">Patagonix Tech</p>
          <p className="rounded-full bg-teal-800 px-3 py-1 text-xs font-medium text-white">Tienda</p>
        </div>
      </header>
      <main className="mx-auto flex max-w-5xl flex-col px-4 py-10">
        <p className="text-sm font-medium uppercase tracking-wider text-teal-800">Retail</p>
        <h1 className="mt-3 text-4xl font-semibold tracking-tight">Tienda Patagonix</h1>
        <p className="mt-4 max-w-xl text-lg leading-relaxed text-stone-600">
          Un escaparate para mirar productos desde el celular y, más adelante, comprarlos con una
          cuenta.
        </p>
      </main>
    </div>
  )
}
