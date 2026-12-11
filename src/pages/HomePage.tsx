import { Search } from 'lucide-react'

export function HomePage() {
  return (
    <main className="mx-auto w-full max-w-3xl px-6 py-16">
      <p className="mb-3 flex items-center gap-2 text-sm font-medium text-stone-600">
        <Search className="size-4" aria-hidden="true" />
        Objetos perdidos y encontrados
      </p>
      <h1 className="text-4xl font-semibold tracking-tight text-stone-950">
        Encontraloose
      </h1>
      <p className="mt-4 text-xl text-stone-800">
        Encuentra lo que perdiste. Devuelve lo que encontraste.
      </p>
      <p className="mt-6 max-w-2xl text-base leading-relaxed text-stone-700">
        Encontraloose es una plataforma digital para publicar, buscar y
        recuperar objetos perdidos o encontrados en universidades, centros
        comerciales, colonias, comunidades y eventos de El Salvador.
      </p>
    </main>
  )
}
