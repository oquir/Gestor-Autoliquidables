import { useMemo } from 'react';
import EntityContext from './EntityContext';
import useEntity from './useEntity';
import type { Props } from './EntityContext.types';

const EntityProvider = ({ children, auto = true, initialCode }: Props) => {
    const { status, loading, error, data, codigo, run, refetch } = useEntity({
        auto,
        initialCode,
    });

    const value = useMemo(
        () => ({ status, loading, error, data, codigo, run, refetch }),
        [status, loading, error, data, codigo, run, refetch]
    );

    return <EntityContext.Provider value={value}>{children}</EntityContext.Provider>;
};

export default EntityProvider;
