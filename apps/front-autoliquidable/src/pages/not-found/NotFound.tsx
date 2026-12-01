import { useCallback, useEffect, useRef } from 'react';
import { useNavigate, useSearchParams, useLocation } from 'react-router-dom';
import { useThemeContext } from '@shared/providers/theme';
import { useDialogContext } from '@shared/providers/dialog';
import { BASE_DIALOG_CONFIG, ERROR_DIALOGS } from '@shared/config';
import { SkeletonLayout } from '@widgets/rit-page-shell';
import isInvalidAccess from './isInvalidAccess';

const NotFound = () => {
    const { showDialog } = useDialogContext();
    const { colors } = useThemeContext();

    const navigate = useNavigate();
    const [searchParams] = useSearchParams();
    const location = useLocation();
    const hasShownDialog = useRef(false);

    const onConfirm = useCallback(() => {
        const redirectUrl = searchParams.get('c')?.trim()
            ? `/RIT?c=${searchParams.get('c')?.trim()}`
            : '/RIT';
        navigate(redirectUrl);
    }, [navigate, searchParams]);

    useEffect(() => {
        if (hasShownDialog.current) return;
        hasShownDialog.current = true;

        const isInvalid = isInvalidAccess(searchParams, location);

        const modalContent = !isInvalid
            ? { ...ERROR_DIALOGS.default, onConfirm }
            : { ...ERROR_DIALOGS.invalid, onConfirm: () => {} };

        // Mostrar el diálogo
        showDialog({
            ...BASE_DIALOG_CONFIG,
            ...modalContent,
            colors,
        });
    }, [location, searchParams, showDialog, onConfirm, colors]);

    return <SkeletonLayout isAnimated={false} colors={colors} />;
};

export default NotFound;
