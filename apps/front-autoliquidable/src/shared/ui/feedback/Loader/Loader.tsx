import type { ThemePalette } from '@shared/types/ThemePalette';
import './Loader.css';

const Loader = ({
    title = 'Un momento por favor.',
    description = 'Estamos procesando su solicitud.',
    colors,
}: {
    title?: string;
    description?: string;
    colors: ThemePalette;
}) => {
    return (
        <div
            className="fixed inset-0 z-[900] flex items-center justify-center bg-black/85 p-6 backdrop-blur-xs"
            role="dialog"
            aria-modal="true"
            aria-labelledby="loader-titulo"
            aria-describedby="loader-descripccion"
            style={{ backgroundColor: `${colors.dark}85` }}
        >
            <div role="status" aria-busy="true" className="flex flex-col items-center gap-4">
                <span
                    className="loader"
                    aria-hidden="true"
                    style={
                        {
                            ['--loader-base' as string]: colors?.base,
                            ['--loader-light' as string]: colors?.light,
                            ['--loader-dark' as string]: colors?.dark,
                        } as React.CSSProperties
                    }
                />
                <div className="flex flex-col items-center gap-1 text-center">
                    <h2 id="loader-titulo" className="text-lg font-bold text-white">
                        {title}
                    </h2>
                    <p id="loader-descripccion" className="text-white/90">
                        {description}
                    </p>
                </div>
            </div>
        </div>
    );
};

export default Loader;
