import type { RequirementsProps } from './types';
import { useThemeContext } from '@shared/providers/theme';
import { AlertIcon } from '@shared/icons';
import { defaultRequirements } from '../../../../mocks';

const Requirements = ({
    title = 'Requisitos para la inscripción de los contribuyentes',
    subtitle,
    items = defaultRequirements,
    className = '',
}: RequirementsProps) => {
    const { colors } = useThemeContext();

    return (
        <section
            className={[
                'border-gray-25 bg-gray-25 rounded-md border px-10 py-4 md:px-16',
                className,
            ]
                .filter(Boolean)
                .join(' ')}
            aria-labelledby="inscription-req-title"
        >
            {/* HEADER con ícono de info */}
            <header className="mb-4 flex justify-normal gap-2 sm:items-center">
                <AlertIcon className="min-h-5 min-w-5" />
                <h3
                    id="inscription-req-title"
                    className="text-sm font-bold text-slate-800 md:text-lg"
                >
                    {title}
                </h3>
            </header>

            {subtitle && <p className="mb-4 text-center text-xs text-slate-600">{subtitle}</p>}

            {/* GRID en 2 columnas con numeración */}
            <ul className="mx-auto grid max-w-3xl grid-cols-1 gap-3 gap-x-8 sm:grid-cols-2 md:gap-0">
                {items.map((item, index) => (
                    <li key={item.id} className="center flex items-start gap-2">
                        {/* Números en círculo */}
                        <span
                            className="inline-grid h-5 w-5 shrink-0 place-items-center rounded-full align-middle text-[0.70rem] leading-none font-semibold text-white"
                            style={{ backgroundColor: colors.base }}
                        >
                            {index + 1}
                        </span>

                        <div className="min-w-0 pt-0.5">
                            {item.text && (
                                <p className="text-xs text-balance text-slate-600">{item.text}</p>
                            )}

                            {item.example && (
                                <p className="text-xs text-slate-500">Ejemplo: {item.example}</p>
                            )}

                            {item.linkHref && (
                                <a
                                    href={item.linkHref}
                                    className="mt-1 inline-block text-xs font-medium hover:underline"
                                    style={{ color: colors.base }}
                                >
                                    {item.linkText ?? 'Ver documento'}
                                </a>
                            )}
                        </div>
                    </li>
                ))}
            </ul>
        </section>
    );
};

export default Requirements;
