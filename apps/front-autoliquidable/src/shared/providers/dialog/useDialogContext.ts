import { useContext } from 'react';
import DialogContext from './DialogContext';

const useDialogContext = () => {
    const context = useContext(DialogContext);

    if (!context) {
        throw new Error('El contexto no puede usarse sin un provider');
    }

    return useContext(DialogContext);
};

export default useDialogContext;
