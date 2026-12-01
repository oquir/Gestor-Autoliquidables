import { useContext } from 'react';
import EntityContext from './EntityContext';

const useEntityContext = () => {
    const ctx = useContext(EntityContext);

    if (!ctx) {
        throw new Error('useEntityContext debe usarse dentro de <EntityProvider>.');
    }

    return ctx;
};

export default useEntityContext;
