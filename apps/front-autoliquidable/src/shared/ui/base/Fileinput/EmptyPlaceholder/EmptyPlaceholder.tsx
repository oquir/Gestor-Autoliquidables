import { ClipIcon } from '@shared/icons';

const EmptyPlaceholder = ({
    color,
    helperText,
    hasError,
    name,
}: {
    color: string;
    helperText?: string;
    hasError: boolean;
    name: string;
}) => (
    <section className="flex items-center gap-3" aria-labelledby={`${name}-label`}>
        <figure
            className="flex h-10 w-7 items-center justify-center rounded-lg shadow-sm"
            style={{ backgroundColor: color }}
            aria-hidden="true"
        >
            <ClipIcon />
        </figure>

        <div className="flex-1">
            <p className="text-sm font-medium text-slate-700">
                Arrastre y suelte sus archivos <span className="hidden sm:inline">aquí</span>{' '}
                <span className="text-slate-500">o</span>{' '}
                <span className="font-semibold underline-offset-2" style={{ color }}>
                    Seleccione archivo
                </span>
            </p>
            {!hasError && helperText && (
                <p id={`${name}-help`} className="text-xs text-slate-500">
                    {helperText}
                </p>
            )}
        </div>
    </section>
);

export default EmptyPlaceholder;
