import { createContext } from 'react';
import type { DataListsContextValue } from './DataListMunContext.types';

const DataListsContext = createContext<DataListsContextValue | null>(null);

export default DataListsContext;
