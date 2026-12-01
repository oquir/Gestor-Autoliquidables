export const normalizeStr = (s: string) =>
    s
        .normalize('NFD')
        .replace(/\p{Diacritic}/gu, '')
        .trim()
        .toLowerCase();

export const toArray = <T>(maybe: T[] | null | undefined): T[] =>
    Array.isArray(maybe) ? maybe : [];
