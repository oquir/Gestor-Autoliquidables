export type Requirement = {
    id: string;
    optional?: boolean; // si es opcional
    text?: string; // detalle o aclaración corta
    example?: string; // ejemplo sugerido (opcional)
    linkHref?: string; // link a formato/documento (opcional)
    linkText?: string; // texto del link (opcional)
};

export type RequirementsProps = {
    title?: string;
    subtitle?: string;
    items?: Requirement[]; // si no pasas items, usa los mock
    className?: string;
};
