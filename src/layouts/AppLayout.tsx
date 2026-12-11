import { Link, Outlet } from 'react-router'

export function AppLayout() {
  return (
    <div className="min-h-svh bg-stone-50 text-stone-900">
      <header className="border-b border-stone-200 bg-white">
        <div className="mx-auto flex w-full max-w-3xl items-center justify-between px-6 py-4">
          <Link to="/" className="text-lg font-semibold tracking-tight">
            Encontraloose
          </Link>
          <nav aria-label="Principal">
            <Link
              to="/"
              aria-current="page"
              className="text-sm font-medium text-stone-700 underline-offset-4 hover:underline"
            >
              Inicio
            </Link>
          </nav>
        </div>
      </header>
      <Outlet />
    </div>
  )
}
