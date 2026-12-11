import type { CanvasField } from '../../types/field'
import { isValidConceptId } from '../fieldConcept/fieldConcept'

// Adjuntos del RIT: destino de un campo archivo, en la lista archivosAdjuntos con el id del tipo de
// documento. El id sigue la regla de los conceptos (entero positivo de 32 bits: int en C#).

export function isAttachmentCapable(fieldType: string): boolean {
  return fieldType === 'file'
}

export function isValidAttachmentId(id: number | undefined): id is number {
  return isValidConceptId(id)
}

// Agrupados por id: dos archivos con el mismo tipo de documento no se distinguen del otro lado.
export function attachmentOwners(fields: CanvasField[]): Map<number, CanvasField[]> {
  const owners: Map<number, CanvasField[]> = new Map()

  for (const field of fields) {
    const binding = field.apiBinding
    if (binding?.kind !== 'attachment' || !isAttachmentCapable(field.type)) continue
    if (!isValidAttachmentId(binding.idTipoDocumentoAdjunto)) continue

    const id: number = binding.idTipoDocumentoAdjunto
    owners.set(id, [...(owners.get(id) ?? []), field])
  }

  return owners
}
