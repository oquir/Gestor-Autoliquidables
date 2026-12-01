import type { ReactNode } from 'react';
import { Banner } from '@widgets/rit-page-shell';

// La carcasa de ICA: mismo ancho que RIT, copy propio (Title de rit-page-shell nombra sus tres tramites); el Banner si se reusa.
const IcaPageShell = ({ children }: { children: ReactNode }) => (
    <div className="min-h-screen bg-gray-25">
        <div className="mx-auto flex max-w-3xl flex-col gap-8 px-4 py-8">
            <header className="flex flex-col items-center gap-5">
                <div className="text-center">
                    <h1 className="text-3xl font-medium tracking-wide text-gray-800">
                        SECRETARÍA DE HACIENDA
                    </h1>
                    <p className="text-xl text-gray-600">
                        Declaración privada <br /> del Impuesto de Industria y Comercio
                    </p>
                </div>
                <Banner />
            </header>
            <main>{children}</main>
        </div>
    </div>
);

export default IcaPageShell;
