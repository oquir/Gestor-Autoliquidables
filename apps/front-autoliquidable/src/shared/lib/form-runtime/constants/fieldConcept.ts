// Calco de Form-Orchestrator/src/constants/fieldConcept.ts (solo lo que el payload usa).

// La clave de la lista de conceptos en el payload. Solo aparece si el formulario declara alguno:
// ICA sin conceptos manda el mismo objeto de siempre.
export const CONCEPTS_PAYLOAD_KEY = 'conceptos';

// IdConcepto es int en el backend: uno mayor haria rechazar la declaracion entera.
export const CONCEPT_ID_MAX: number = 2_147_483_647;
