import { RemoveIcon, RowIcon } from '@shared/icons';
import { Button } from '@shared/ui/base';
import { useThemeContext } from '@shared/providers/theme';

const Footer = ({
    step,
    isLastStep,
    back,
    next,
}: {
    step: number;
    isLastStep: boolean;
    back: () => void;
    next: () => void;
}) => {
    const { colors } = useThemeContext();

    const customStyle = {
        '--btn-bg': colors.base,
        '--btn-bg-hover': colors.dark,
    } as React.CSSProperties;

    return (
        <footer className="flex items-center justify-center gap-4" style={customStyle}>
            <Button
                key="back"
                type="button"
                label="Atrás"
                onClick={back}
                disabled={step === 0}
                className="bg-secondary text-gray-45 min-w-10 cursor-pointer gap-2 text-sm hover:bg-gray-200"
            >
                <RemoveIcon className="text-gray-45 h-4 w-4" />
            </Button>

            {!isLastStep ? (
                <Button
                    key="continue"
                    type="button"
                    label="Continuar"
                    onClick={next}
                    className="min-w-10 cursor-pointer gap-2 bg-[var(--btn-bg)] text-sm text-white hover:bg-[var(--btn-bg-hover)]"
                >
                    <RowIcon className="h-4 w-4 text-white" />
                </Button>
            ) : (
                <Button
                    key="submit"
                    type="submit"
                    label="Enviar Solicitud"
                    className="min-w-10 cursor-pointer gap-2 bg-[var(--btn-bg)] text-sm text-white hover:bg-[var(--btn-bg-hover)]"
                >
                    <RowIcon className="h-4 w-4 text-white" />
                </Button>
            )}
        </footer>
    );
};

export default Footer;
