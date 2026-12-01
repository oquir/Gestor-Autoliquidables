import { createContext } from 'react';
import type { TapContextProps } from './TabContext.types';

const TabContext = createContext<TapContextProps>({
    typeForm: 'inscripcion',
    onChangeForm: () => {},
});

export default TabContext;
