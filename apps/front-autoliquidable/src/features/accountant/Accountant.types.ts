export interface TipoDocumento {
    idTipoDocumento: number;
    tipoDocumento: string;
}

export interface AccountantFormProps {
    panelId: string;
    tabId: string;
    documents: TipoDocumento[];
    loading: boolean;
    isOptional: boolean;
    hasAccountant: boolean;
    isDisabled: boolean;
    isModificate: boolean;
}
