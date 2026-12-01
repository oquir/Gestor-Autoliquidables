import type { DataEntity } from './DataEntity';

export type EntityContextValue = {
    // estado
    status: 'idle' | 'loading' | 'success' | 'error';
    loading: boolean;
    error: string | null;

    // datos
    data: DataEntity | null;
    codigo: string | null;

    // helpers
    run: (code?: string) => Promise<DataEntity | null>;
    refetch: () => Promise<DataEntity | null>;
};

export type Props = {
    children: React.ReactNode;
    auto?: boolean;
    initialCode?: string;
};
