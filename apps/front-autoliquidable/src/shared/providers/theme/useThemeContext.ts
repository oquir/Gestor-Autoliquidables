import { useContext } from 'react';
import ThemeContext from './ThemeContext';

const useThemeContext = () => {
    const context = useContext(ThemeContext);

    if (!context) {
        throw new Error('El contexto no puede usarse sin un provider');
    }

    return useContext(ThemeContext);
};

export default useThemeContext;
