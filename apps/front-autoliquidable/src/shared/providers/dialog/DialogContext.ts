import { createContext } from 'react';
import type { DialogContextProps } from './types';

const DialogContext = createContext<DialogContextProps>({
    open: false,
    showDialog: () => {},
    hiddenDialog: () => {},
});

export default DialogContext;
