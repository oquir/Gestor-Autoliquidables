export type RepLegMock = {
    /** Muestra u oculta la sección de Responsable Legal (default: true) */
    showLegalRep?: boolean;
    accountant?: {
        /** Habilita la sección de Contador/Revisor */
        enabled: boolean;
        /** Si true: el usuario decide (SI/NO). Si false: la sección se muestra obligatoria */
        optional?: boolean;
        /** Permite elegir "Contador" o "Revisor Fiscal" */
        allowRoleSelect?: boolean;
        /** Cantidad de adjuntos exigidos al Contador/Revisor (default: 4) */
        docsRequired?: number;
        /** Etiqueta para el selector/pregunta */
        label?: string;
    };
};

/* ============ MOCKS ============ */

/** 1) Ambos: Responsable Legal + Contador/Revisor (opcional con SI/NO) */
export const cfgBoth: RepLegMock = {
    showLegalRep: true,
    accountant: {
        enabled: true,
        optional: true, // aparece el toggle SI/NO
        allowRoleSelect: true,
        docsRequired: 4,
        label: '¿Cuenta con Contador o Revisor?',
    },
};

/** 2) Solo Responsable Legal */
export const cfgOnlyLegal: RepLegMock = {
    showLegalRep: true,
    accountant: {
        enabled: false,
    },
};

/** 3) Solo Contador/Revisor (obligatorio, sin SI/NO) */
export const cfgOnlyAccountant: RepLegMock = {
    showLegalRep: false,
    accountant: {
        enabled: true,
        optional: false, // se muestra siempre (obligatorio)
        allowRoleSelect: true,
        docsRequired: 4,
        label: 'Datos del Contador/Revisor',
    },
};
