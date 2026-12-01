import { CONCEPT_ID_MAX } from '../constants/fieldConcept';

// Conceptos tributarios: tercer destino del valor, en la lista `conceptos` del payload con el id de
// la tabla del backend. El JSON ya trae el tipo de dato resuelto (apiBinding.tipo).

// Un id fuera de rango no viaja: el backend rechazaria la declaracion entera por un solo concepto.
export function isValidConceptId(id: number | undefined): id is number {
    return id !== undefined && Number.isInteger(id) && id > 0 && id <= CONCEPT_ID_MAX;
}
