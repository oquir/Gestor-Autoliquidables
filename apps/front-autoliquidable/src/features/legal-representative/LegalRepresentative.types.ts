export interface TipoDocumento {
    idTipoDocumento: number;
    tipoDocumento: string;
}

export interface LegalRepresentativeFormProps {
    panelId: string;
    tabId: string;
    documents: TipoDocumento[];
    loading: boolean;
    isModificate: boolean;
}
