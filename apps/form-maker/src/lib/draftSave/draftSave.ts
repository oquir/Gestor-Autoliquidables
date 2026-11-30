import { toast } from 'sonner'
import type { DraftPayload, DraftSaveResult, LocalWriteResult } from '../../types'
import { saveDraft } from '../persistence/persistence'
import {
  BANK_SAVE_TOAST_ID,
  BANK_SAVE_TOAST_TITLE,
  DRAFT_SAVE_TOAST_ID,
  DRAFT_SAVE_TOAST_TITLE,
} from './draftSave.constants'

// Los cuatro sitios que guardan el borrador (autoguardado, Guardar, Ctrl+S y abrir un archivo)
// cuentan el resultado igual: "Guardado" solo si se guardo; si no, un toast de error, que se repite
// en cada intento fallido. Toca la UI (sonner); el guardado en si es lib/persistence. Es asincrono:
// "Guardado" se marca cuando el navegador confirma, no al pedirlo. Nunca lanza.
export async function saveDraftOrWarn(
  payload: Omit<DraftPayload, 'savedAt' | 'schemaVersion'>,
  markSaved: () => void,
): Promise<void> {
  const result: DraftSaveResult = await saveDraft(payload)

  if (result.ok) {
    // Un aviso de un intento anterior ya no es cierto.
    toast.dismiss(DRAFT_SAVE_TOAST_ID)
    markSaved()
    return
  }

  toast.error(DRAFT_SAVE_TOAST_TITLE, { id: DRAFT_SAVE_TOAST_ID, description: result.error })
}

// Los bancos del simulador guardan sin esperar y avisan solo si fallo: el cambio queda en pantalla
// de todos modos, pero no sobrevive a recargar. Antes un almacenamiento lleno lanzaba dentro de la
// accion y el cambio se perdia sin decir nada.
export function warnIfBankNotSaved(result: LocalWriteResult): void {
  // Guardar bien no descarta un aviso anterior: el toast se cierra solo.
  if (result.ok) return

  toast.error(BANK_SAVE_TOAST_TITLE, {
    id: BANK_SAVE_TOAST_ID,
    description:
      result.reason === 'quota'
        ? 'No cupo en el almacenamiento del navegador. El cambio vale en esta sesión, pero no se conservará al recargar.'
        : 'El navegador no dejó guardar el cambio. Vale en esta sesión, pero no se conservará al recargar.',
  })
}
