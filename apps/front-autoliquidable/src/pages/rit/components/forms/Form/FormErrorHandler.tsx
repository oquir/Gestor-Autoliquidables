import { useEffect, useRef } from 'react';
import { useEntityContext } from '@entities/municipality';
import { SkeletonLayout } from '@widgets/rit-page-shell';
import { useThemeContext } from '@shared/providers/theme';
import { useDialogContext } from '@shared/providers/dialog';
import { ERROR_CONTENT, ERROR_DIALOG_BASE, ERROR_TYPES } from '@shared/config';

const FormErrorHandler = ({ children }: { children: React.ReactNode }) => {
    const { loading, status, error, codigo } = useEntityContext();
    const { showDialog } = useDialogContext();
    const { colors } = useThemeContext();
    const hasShownError = useRef(false);

    // Detectar tipo de error
    const getErrorType = () => {
        if (status !== 'error' || loading) return null;

        if (error === ERROR_TYPES.NO_CODE && codigo === null) return 'NO_CODE';
        if (error === ERROR_TYPES.NOT_REGISTERED && codigo !== null) return 'NOT_REGISTERED';
        if (error) return 'UNEXPECTED_ERROR';

        return null;
    };

    const errorType = getErrorType();

    // Reset flag cuando se resuelve el error
    useEffect(() => {
        if (!errorType) {
            hasShownError.current = false;
        }
    }, [errorType]);

    // Mostrar diálogo de error (solo una vez)
    useEffect(() => {
        if (!errorType || hasShownError.current) return;

        hasShownError.current = true;
        showDialog({
            ...ERROR_DIALOG_BASE,
            title: ERROR_CONTENT[errorType].title,
            description: ERROR_CONTENT[errorType].description,
            colors,
        });
    }, [errorType, showDialog, colors]);

    // Si hay error, mostrar skeleton estático
    if (errorType) {
        return <SkeletonLayout isAnimated={false} colors={colors} />;
    }

    return <>{children}</>;
};

export default FormErrorHandler;
