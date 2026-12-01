// Calco de Form-Orchestrator/src/types/fieldDate.ts: solo lo que el campo fecha exportado usa.

// Claves en espanol: el objeto viaja tal cual en el payload.
export interface DateRangeValue {
    desde: string;
    hasta: string;
}

// Tokens YYYY, MM, DD; lo demas es separador literal.
export type DateFormatId =
    | 'DD/MM/YYYY'
    | 'MM/DD/YYYY'
    | 'YYYY-MM-DD'
    | 'DD-MM-YYYY'
    | 'YYYY/MM/DD'
    | 'DD.MM.YYYY'
    | 'YYYYMMDD';

// Estructural, para que sirva con cualquier campo que traiga estas claves.
export interface DateCapableField {
    type: string;
    dateRange?: boolean;
    includesTime?: boolean;
    dateFormat?: DateFormatId;
}
