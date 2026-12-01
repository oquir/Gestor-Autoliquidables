import { useContext } from 'react';
import TabContext from './TabContext';

const useTabContext = () => {
    const context = useContext(TabContext);

    if (!context) {
        throw new Error('El contexto no puede usarse sin un provider');
    }

    return useContext(TabContext);
};

export default useTabContext;
