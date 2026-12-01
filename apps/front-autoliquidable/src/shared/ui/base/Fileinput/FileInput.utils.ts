/** Convierte el string de accept (ej: "image/png,.pdf") en un array normalizado */
export const parseAcceptList = (accept?: string): string[] => {
    if (!accept) return [];

    return accept
        .split(',')
        .map((s) => s.trim().toLowerCase())
        .filter(Boolean);
};

/** Verifica si un archivo cumple con alguna de las reglas de accept */
export const matchesAccept = (file: File, acceptList: string[]): boolean => {
    if (acceptList.length === 0) return true;

    const mime = file.type.toLowerCase();
    const name = file.name.toLowerCase();

    return acceptList.some((rule) => {
        if (rule.endsWith('/*')) {
            const base = rule.slice(0, -2);
            return mime.startsWith(base);
        }

        if (rule.includes('/')) {
            return mime === rule;
        }

        return rule.startsWith('.') && name.endsWith(rule);
    });
};

/** Crea un FileList nuevo a partir de un array de File (útil para mutaciones inmutables) */
export const createFileList = (fileArray: File[]): FileList => {
    const dt = new DataTransfer();
    fileArray.forEach((file) => {
        dt.items.add(file);
    });

    return dt.files;
};

/** Formatea bytes a B/KB/MB/GB/TB */
export const formatBytes = (bytes: number): string => {
    if (bytes === 0) return '0 B';
    const k = 1024;
    const units = ['B', 'KB', 'MB', 'GB', 'TB'] as const;
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    const v = bytes / k ** i;

    return `${i === 0 ? Math.round(v) : v.toFixed(1)} ${units[i]}`;
};
