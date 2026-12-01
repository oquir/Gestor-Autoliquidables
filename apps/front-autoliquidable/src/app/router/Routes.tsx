import { lazy, Suspense } from 'react';
import { Navigate } from 'react-router-dom';
import type { RouteObject } from 'react-router-dom';
import { DataListsMunProvider } from '@entities/catalog';
import NotFound from '@pages/not-found/NotFound';
import RouteFallback from './RouteFallback';
import { DialogProvider } from '@shared/providers/dialog';
import { ThemeProvider } from '@shared/providers/theme';
import { EntityProvider } from '@entities/municipality';

// ICA arrastra el motor y zod: se carga solo al entrar a su ruta.
// eslint-disable-next-line react-refresh/only-export-components -- el lazy vive junto a las rutas que lo usan
const ICAForm = lazy(() => import('@pages/ica/ICAForm'));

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
];

export default routes;
