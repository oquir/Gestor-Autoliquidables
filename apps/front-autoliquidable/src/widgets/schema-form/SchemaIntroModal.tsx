import type { CSSProperties } from 'react';
import { useThemeContext } from '@shared/providers/theme';
import type { ExportedStep } from '@shared/types';
import SchemaStep from './SchemaStep';
import type { SchemaFormApi } from './types';

interface SchemaIntroModalProps {
    api: SchemaFormApi;
    stepIndex: number;
    onNext: () => void;
    onBack: () => void;
}

// Los pasos de setupConfig.introModal, respondidos ANTES del formulario; el motor los trata como campos mas, aca solo se agrega la carcasa que no se puede cerrar ni saltar.
const SchemaIntroModal = ({ api, stepIndex, onNext, onBack }: SchemaIntroModalProps) => {
    const { colors } = useThemeContext();
    const pasos: ExportedStep[] = api.model.introSteps;
    const paso: ExportedStep | undefined = pasos[stepIndex];

    if (!paso) return null;

    const esUltimo: boolean = stepIndex === pasos.length - 1;

    const paleta = {
        '--intro-base': colors.base,
        '--intro-dark': colors.dark,
    } as CSSProperties;

    return (
        <div
            className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6"
            role="dialog"
            aria-modal="true"
            aria-labelledby="intro-title"
        >
            <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" aria-hidden="true" />

            <article
                style={paleta}
                className="relative z-10 flex max-h-[85vh] w-full max-w-xl flex-col overflow-hidden rounded-2xl bg-white shadow-xl"
            >
                <header className="shrink-0 px-6 pt-6">
                    <p className="text-xs font-medium text-slate-500">
                        Paso {stepIndex + 1} de {pasos.length}
                    </p>
                    <h2 id="intro-title" className="text-lg font-semibold text-slate-800">
                        {paso.title}
                    </h2>
                    {paso.subtitle && (
                        <p className="mt-1 text-sm text-slate-600">{paso.subtitle}</p>
                    )}
                </header>

                <div className="min-h-0 flex-1 overflow-auto px-6 py-5">
                    <SchemaStep step={paso} api={api} />
                </div>

                <footer className="flex shrink-0 items-center justify-end gap-2 border-t border-gray-55 px-6 py-4">
                    {stepIndex > 0 && (
                        <button
                            type="button"
                            onClick={onBack}
                            className="rounded-xl bg-secondary px-4 py-2 text-sm font-medium text-gray-45 transition-colors hover:cursor-pointer hover:bg-gray-200"
                        >
                            Atrás
                        </button>
                    )}
                    <button
                        type="button"
                        onClick={onNext}
                        className="rounded-xl bg-[var(--intro-base)] px-6 py-2 text-sm font-medium text-white transition-colors hover:cursor-pointer hover:bg-[var(--intro-dark)]"
                    >
                        {esUltimo ? 'Comenzar declaración' : 'Siguiente'}
                    </button>
                </footer>
            </article>
        </div>
    );
};

export default SchemaIntroModal;
