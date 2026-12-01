export const ACCEPTED_FILE_TYPES = {
    // Documentos
    PDF: 'application/pdf',
    DOC: 'application/msword',
    DOCX: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',

    // Hojas de cálculo
    XLS: 'application/vnd.ms-excel',
    XLSX: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',

    // Imágenes
    JPG: 'image/jpeg',
    JPEG: 'image/jpeg',
    PNG: 'image/png',
} as const;

// String para el atributo accept del input
export const ACCEPT_STRING = [
    ACCEPTED_FILE_TYPES.PDF,
    ACCEPTED_FILE_TYPES.DOC,
    ACCEPTED_FILE_TYPES.DOCX,
    ACCEPTED_FILE_TYPES.XLS,
    ACCEPTED_FILE_TYPES.XLSX,
    ACCEPTED_FILE_TYPES.JPG,
    ACCEPTED_FILE_TYPES.PNG,
].join(',');

// Array para validaciones
export const ACCEPT_ARRAY = [
    'application/pdf',
    'application/msword',
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    'application/vnd.ms-excel',
    'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
    'image/jpeg',
    'image/png',
    // Extensiones como fallback (algunos browsers no envían MIME correcto)
    '.pdf',
    '.doc',
    '.docx',
    '.xls',
    '.xlsx',
    '.jpg',
    '.jpeg',
    '.png',
];
