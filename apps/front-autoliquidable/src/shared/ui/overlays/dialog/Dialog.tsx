import { useEffect, useRef } from 'react';
import type { DialogProps } from './types';

const Dialog = ({
    open,
    title = '¿Cambiar de formulario?',
    description = 'Esto borrará todos los datos ya ingresados.',
    confirmText = 'Cambiar',
    cancelText = 'Cancelar',
    onConfirm,
    onCancel,
    showCancelButton = true,
    showConfirmButton = true,
    icon,
    className,
    colors,
}: DialogProps) => {
    const dialogRef = useRef<HTMLDivElement>(null);
    const confirmBtn = useRef<HTMLButtonElement>(null);

    useEffect(() => {
        if (!open) return;

        const prevActive = document.activeElement as HTMLElement | null;
        confirmBtn.current?.focus();

        const onKey = (e: KeyboardEvent) => {
            if (e.key === 'Escape' && onCancel) onCancel();
        };

        // Prevenir scroll del body cuando el dialog está abierto
        document.body.style.overflow = 'hidden';
        document.addEventListener('keydown', onKey);

        return () => {
            document.removeEventListener('keydown', onKey);
            document.body.style.overflow = '';
            prevActive?.focus?.();
        };
    }, [open, onCancel]);

    if (!open) return null;

    return (
        <div
            className={`fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 ${className || ''}`}
            role="dialog"
            aria-modal="true"
            aria-labelledby="confirm-title"
            aria-describedby="confirm-desc"
        >
            {/* Overlay */}
            <div
                className="absolute inset-0 bg-black/40 backdrop-blur-sm"
                onClick={onCancel}
                aria-hidden="true"
            />

            {/* Card */}
            <article
                ref={dialogRef}
                className="relative z-10 w-full max-w-sm rounded-2xl bg-white p-5 shadow-xl sm:p-6"
            >
                {/* Icon opcional */}
                {icon && <div className="mb-4 flex justify-center">{icon}</div>}

                {/* Título */}
                <header className="text-center text-lg font-semibold text-gray-900 sm:text-xl">
                    <h2 id="confirm-title">{title}</h2>
                </header>

                {/* Descripción */}
                <p
                    id="confirm-desc"
                    className="mt-2 text-center text-sm text-gray-600 sm:text-base"
                >
                    {description}
                </p>

                {/* Botones */}
                <footer
                    className={`mt-6 flex flex-col gap-2 sm:flex-row sm:items-center ${
                        showCancelButton ? 'sm:justify-around' : 'sm:justify-center'
                    }`}
                    style={
                        {
                            '--bg-base': colors.base,
                            '--bg-dark': colors.dark,
                        } as React.CSSProperties
                    }
                >
                    {/* En móvil: botón de confirmar primero (más prominente) */}
                    {showConfirmButton && onConfirm && (
                        <button
                            ref={confirmBtn}
                            type="button"
                            onClick={onConfirm}
                            className="order-1 w-full cursor-pointer rounded-xl bg-[var(--bg-base)] px-6 py-3 text-sm font-medium text-white transition-colors hover:bg-[var(--bg-dark)] active:scale-[0.98] sm:order-2 sm:w-auto sm:py-2"
                        >
                            {confirmText}
                        </button>
                    )}

                    {showCancelButton && onCancel && (
                        <button
                            type="button"
                            onClick={onCancel}
                            className="order-2 w-full cursor-pointer rounded-xl border border-gray-200 px-3 py-3 text-sm font-medium text-gray-700 transition-colors hover:bg-gray-50 active:scale-[0.98] sm:order-1 sm:w-auto sm:py-2"
                        >
                            {cancelText}
                        </button>
                    )}
                </footer>
            </article>
        </div>
    );
};

export default Dialog;
