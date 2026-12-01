// Sube el formulario a la API (lib/formUpload) y cuenta la espera con un toast que pasa de cargando
// a listo. Corre despues de la revision (useExportReview). El en-curso vive en el store y no aca: si
// se pliega el panel a mitad de la subida, el boton del chip tiene que seguir bloqueado.
import { toast } from 'sonner'
import { buildFormExport } from '../../lib/exportForm/exportForm'
import { uploadFormExport } from '../../lib/formUpload/formUpload'
import { useFormStore } from '../../store/formStore'
import type { FormExport } from '../../types/exportForm'
import type { FormState } from '../../types/formStoreTypes'
import type { FormUploadResult } from '../../types/upload'
import { UPLOAD_TOAST_COPY } from './useFormUpload.constants'
import type { UseFormUploadResult } from './useFormUpload.types'
import { describeApiError } from '../../lib/fakeApi/fakeApi'
import { describeUpload } from './useFormUpload.utils'

export function useFormUpload(): UseFormUploadResult {
  const isUploading: boolean = useFormStore((state) => state.isUploadingForm)

  function upload(): void {
    const state: FormState = useFormStore.getState()
    if (state.isUploadingForm) return

    state.setUploadingForm(true)
    const toastId: string | number = toast.loading(UPLOAD_TOAST_COPY.loading, {
      description: UPLOAD_TOAST_COPY.loadingDescription,
    })

    // Se arma dentro de la promesa: un fallo al compilar tambien termina en el toast de error.
    const request: Promise<FormUploadResult> = Promise.resolve().then(() => {
      // Sin builderDraft: el consumidor no lo usa y pesa lo que el formulario entero.
      const file: FormExport = buildFormExport(
        state.formSteps,
        state.setupConfig,
        state.introModal.steps,
        state.formScript,
      )
      return uploadFormExport(file)
    })

    request
      .then((result) => {
        // Simulada: el dashboard no respondio y nada se guardo; no se celebra como si hubiera llegado.
        const show = result.mode === 'publicado' ? toast.success : toast.warning
        show(
          result.mode === 'publicado' ? UPLOAD_TOAST_COPY.success : UPLOAD_TOAST_COPY.simulated,
          {
            id: toastId,
            description: describeUpload(result),
          },
        )
      })
      .catch((error: unknown) => {
        toast.error(UPLOAD_TOAST_COPY.error, {
          id: toastId,
          description: describeApiError(error),
        })
      })
      .finally(() => useFormStore.getState().setUploadingForm(false))
  }

  return { isUploading, upload }
}
