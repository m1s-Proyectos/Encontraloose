import { BrowserRouter, Route, Routes } from 'react-router'
import { AppLayout } from '../layouts/AppLayout.tsx'
import { HomePage } from '../pages/HomePage.tsx'

export function AppRoutes() {
  return (
    <BrowserRouter>
      <Routes>
        <Route element={<AppLayout />}>
          <Route index element={<HomePage />} />
        </Route>
      </Routes>
    </BrowserRouter>
  )
}
