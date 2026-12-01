import { lazy, Suspense } from 'react'
import { Navigate } from 'react-router-dom'
import type { RouteObject } from 'react-router-dom'
import { DataListsMunProvider } from './providers/catalog'
import NotFound from './pages/NotFound'
import { RouteFallback } from './components/molecules'
import { DialogProvider } from './providers/dialog'
import { ThemeProvider } from './providers/theme'
import { EntityProvider } from './providers/municipality'

// ICA arrastra el motor y zod: se carga solo al entrar a su ruta.
// eslint-disable-next-line react-refresh/only-export-components -- el lazy vive junto a las rutas que lo usan
const ICAForm = lazy(() => import('./pages/ICAForm'))

const routes: RouteObject[] = [
  {
    path: '/',
    element: <Navigate to="/ICA" replace />,
  },
  {
    path: 'ICA',
    element: (
      <ThemeProvider>
        <EntityProvider>
          <DataListsMunProvider>
            <DialogProvider>
              <Suspense fallback={<RouteFallback />}>
                <ICAForm />
              </Suspense>
            </DialogProvider>
          </DataListsMunProvider>
        </EntityProvider>
      </ThemeProvider>
    ),
  },
  {
    path: '/*',
    element: (
      <ThemeProvider>
        <DialogProvider>
          <NotFound />
        </DialogProvider>
      </ThemeProvider>
    ),
  },
]

export default routes
