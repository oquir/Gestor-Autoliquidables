import { FilePdf } from 'reicon-react'
import { FORM_TYPES } from '../../../constants'
import { hasPdfDesign } from '../../../lib'
import { useFormStore } from '../../../store'
import { Tooltip } from '../../atoms'
import { PDF_BUTTON_CLASSES } from './PdfDesignerButton.constants'
import type { PdfDesignerButtonProps } from './PdfDesignerButton.types'

// Una plantilla por impuesto, no por formulario: dos formularios del mismo impuesto comparten la
// misma. Solo en el chip plegado: con el panel abierto se entra por la vista previa.
export function PdfDesignerButton({ iconOnly = false }: PdfDesignerButtonProps) {
  const formType = useFormStore((state) => state.setupConfig.formType)
  const setPdfDesignerOpen = useFormStore((state) => state.setPdfDesignerOpen)

  // El RIT es una solicitud: no tiene PDF.
  if (!hasPdfDesign(formType)) return null

  const taxLabel: string | undefined = FORM_TYPES.find((option) => option.value === formType)?.label
  const label: string = `Diseñar el PDF de la declaración · ${
    taxLabel ? `Plantilla de ${taxLabel}` : 'el formulario no tiene impuesto definido'
  }`

  return (
    <Tooltip content={label}>
      <button
        type="button"
        onClick={() => setPdfDesignerOpen(true)}
        aria-label={iconOnly ? label : undefined}
        className={PDF_BUTTON_CLASSES}
      >
        <FilePdf size={13} />
        {!iconOnly && 'Diseñar PDF'}
      </button>
    </Tooltip>
  )
}
