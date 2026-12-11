import { Outlet, useLocation } from 'react-router'
import { BarraMovil } from '../components/layout/BarraMovil.tsx'
import { Footer } from '../components/layout/Footer.tsx'
import { Header } from '../components/layout/Header.tsx'

export function AppLayout() {
  const { pathname } = useLocation()

  return (
    <div className="flex min-h-svh flex-col overflow-x-clip bg-fondo pb-[calc(4.25rem+env(safe-area-inset-bottom))] font-ui text-tinta md:pb-0">
      <Header key={pathname} />
      <div className="flex-1">
        <Outlet />
      </div>
      <Footer />
      <BarraMovil />
    </div>
  )
}
