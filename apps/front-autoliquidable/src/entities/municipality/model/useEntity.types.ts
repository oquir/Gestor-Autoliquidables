import type { DataEntity } from './DataEntity';

export type { DataEntity };

export type Status = 'idle' | 'loading' | 'success' | 'error';

export type Options = {
    /** Ejecutar automáticamente al montar si hay código disponible */
    auto?: boolean;
    /** Código inicial (si no lo pasas, lo toma de la URL ?c=) */
    initialCode?: string;
};
