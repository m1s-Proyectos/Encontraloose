import { lazy, Suspense } from 'react'
import { Route, Routes } from 'react-router'
import { GuestRoute, ProtectedRoute } from '../auth/RutasSesion.tsx'
import { AppLayout } from '../layouts/AppLayout.tsx'
import { AuthLayout } from '../layouts/AuthLayout.tsx'
import { ConfirmarCorreoPage } from '../pages/ConfirmarCorreoPage.tsx'
import { HomePage } from '../pages/HomePage.tsx'
import { IniciarSesionPage } from '../pages/IniciarSesionPage.tsx'
import { PanelPage } from '../pages/PanelPage.tsx'
import { PerfilPage } from '../pages/PerfilPage.tsx'
import { RecuperarContrasenaPage } from '../pages/RecuperarContrasenaPage.tsx'
import { RegistroPage } from '../pages/RegistroPage.tsx'
import { RestablecerContrasenaPage } from '../pages/RestablecerContrasenaPage.tsx'

const PaginaDiseno = import.meta.env.DEV
  ? lazy(() => import('../pages/DisenoPage.tsx'))
  : null

export function AppRoutes() {
  return (
    <Routes>
      {PaginaDiseno ? (
        <Route
          path="diseno"
          element={
            <Suspense fallback={null}>
              <PaginaDiseno />
            </Suspense>
          }
        />
      ) : null}
      <Route element={<AppLayout />}>
        <Route index element={<HomePage />} />
        <Route element={<ProtectedRoute />}>
          <Route path="panel" element={<PanelPage />} />
          <Route path="perfil" element={<PerfilPage />} />
        </Route>
      </Route>
      <Route element={<AuthLayout />}>
        <Route path="confirmar-correo" element={<ConfirmarCorreoPage />} />
        <Route path="restablecer-contrasena" element={<RestablecerContrasenaPage />} />
        <Route element={<GuestRoute />}>
          <Route path="registro" element={<RegistroPage />} />
          <Route path="iniciar-sesion" element={<IniciarSesionPage />} />
          <Route path="recuperar-contrasena" element={<RecuperarContrasenaPage />} />
        </Route>
      </Route>
    </Routes>
  )
}
