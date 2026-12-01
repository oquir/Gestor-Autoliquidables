import { createContext } from 'react';
import type { EntityContextValue } from './EntityContext.types';

const EntityContext = createContext<EntityContextValue | null>(null);

export default EntityContext;
