import { useState } from 'react';
import DialogContext from './DialogContext';
import type { DialogProps } from './types';
import { Dialog } from '@shared/ui/overlays';

const DialogProvider = ({ children }: { children: React.ReactNode }) => {
    const [dialogProps, setDialogProps] = useState<DialogProps>({
        open: false,
        className: '',
        title: '',
        description: '',
        confirmText: '',
        cancelText: '',
        onConfirm: () => {},
        onCancel: () => {},
        colors: {
            base: '#838383',
            dark: '#696969',
            light: '#a2a2a2',
        },
    });

    const showDialog = (Props: Omit<DialogProps, 'open'>) => {
        setDialogProps({ open: true, ...Props });
    };

    const hiddenDialog = () => {
        setDialogProps((prevProps) => {
            return {
                ...prevProps,
                open: false,
            };
        });
    };

    return (
        <DialogContext.Provider value={{ open: dialogProps.open, showDialog, hiddenDialog }}>
            {children}
            <Dialog {...dialogProps} />
        </DialogContext.Provider>
    );
};

export default DialogProvider;
