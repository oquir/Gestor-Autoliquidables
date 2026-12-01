import { lazy, Suspense } from 'react';
import { Navigate } from 'react-router-dom';
import type { RouteObject } from 'react-router-dom';
import { TabProvider } from '@features/switch-tramite';
import { DataListsMunProvider } from '@entities/catalog';
import RITForm from '@pages/rit/RITForm';
import NotFound from '@pages/not-found/NotFound';
import RouteFallback from './RouteFallback';
import { DialogProvider } from '@shared/providers/dialog';
import { ThemeProvider } from '@shared/providers/theme';
import { EntityProvider } from '@entities/municipality';

// ICA arrastra el motor y zod, que RIT no usa: se carga solo al entrar a su ruta.
const ICAForm = lazy(() => import('@pages/ica/ICAForm'));

const routes: RouteObject[] = [
    {
        path: '/',
        element: <Navigate to="/RIT" replace />,
    },
    {
        path: 'RIT',
        element: (
            <ThemeProvider>
                <EntityProvider>
                    <DataListsMunProvider>
                        <TabProvider>
                            <DialogProvider>
                                <RITForm />
                            </DialogProvider>
                        </TabProvider>
                    </DataListsMunProvider>
                </EntityProvider>
            </ThemeProvider>
        ),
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
