import { useContext } from 'react';
import DataListsContext from './DataListMunContext';

const useDataListsMunContext = () => {
    const ctx = useContext(DataListsContext);

    if (!ctx) {
        throw new Error('useDataListsMunContext debe usarse dentro de <DataListsMunProvider>.');
    }

    return ctx;
};

export default useDataListsMunContext;
