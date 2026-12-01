import type { RichTextContent } from '../../../types/richText';

// Lo minimo para MOSTRAR contenido con formato. El editor de Form-Orchestrator vive del otro lado:
// aca solo llega contenido ya sanitizado, y lo unico que hace falta es saber si esta vacio y no
// abrir un enlace que no deberia.

const ALLOWED_PROTOCOLS: string[] = ['http:', 'https:', 'mailto:'];

export function isEmptyRichText(content: RichTextContent | undefined): boolean {
    if (!content || content.length === 0) return true;

    return content.every((paragraph) =>
        paragraph.children.every((leaf) => leaf.text.trim() === '')
    );
}

// Solo http, https y mailto; a lo que no trae esquema se le antepone https. El JSON llega de un
// endpoint, asi que un href se comprueba aca aunque del otro lado ya se haya comprobado.
export function safeHref(raw: string | null | undefined): string | undefined {
    if (!raw) return undefined;

    const trimmed: string = raw.trim();
    if (trimmed === '') return undefined;

    const candidate: string = /^[a-zA-Z][a-zA-Z0-9+.-]*:/.test(trimmed)
        ? trimmed
        : `https://${trimmed}`;

    try {
        const url: URL = new URL(candidate);
        if (ALLOWED_PROTOCOLS.includes(url.protocol)) return url.toString();
    } catch {
        // una URL que no parsea simplemente no se acepta
    }

    return undefined;
}
