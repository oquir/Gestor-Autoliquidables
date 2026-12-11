import { CONCEPT_VALUE_KEY } from '../../../../constants/fieldConcept'
import { useApiMappingPanel } from '../../../../hooks/useApiMappingPanel/useApiMappingPanel'
import { isPresentationalField } from '../../../../lib/fieldKind/fieldKind'
import { allowsManualOptions, isOptionBasedField } from '../../../../lib/fieldOptions/fieldOptions'
import type { CanvasField } from '../../../../types/field'
import { ApiPathSelect } from '../../../molecules/ApiPathSelect/ApiPathSelect'
import { LabeledInput } from '../../../molecules/LabeledInput/LabeledInput'
import { PanelSection } from '../../../molecules/PanelSection/PanelSection'
import { PayloadDestinationSwitch } from '../../../molecules/PayloadDestinationSwitch/PayloadDestinationSwitch'
import { FieldOptionsModal } from '../../FieldOptionsModal/FieldOptionsModal'
import { FieldDataSourceEditor } from '../FieldDataSourceEditor/FieldDataSourceEditor'
import {
  ATTACHMENT_HINT,
  DESTINATION_DESCRIPTION,
  ERROR_CLASSES,
  EXCLUDED_HINT,
  HINT_CLASSES,
  NOTE_CLASSES,
  OPTIONS_DISCARD_HINT,
  PENDING_PATH_HINT,
  RIT_DESTINATION_DESCRIPTION,
  WARNING_CLASSES,
} from './ApiMappingPanel.constants'

export function ApiMappingPanel({ field }: { field: CanvasField }) {
  const {
    isRit,
    destination,
    disabledDestinations,
    path,
    leaves,
    isOrphan,
    isHostPath,
    showTypeMismatch,
    resolvedType,
    group,
    awaitsGroupArrayPath,
    conceptId,
    conceptKind,
    conceptClash,
    attachmentId,
    attachmentClash,
    dataSourceCandidates,
    isAskingOptions,
    handleDestinationChange,
    handleOptionsConfirm,
    handleOptionsCancel,
    handlePathChange,
    handleConceptIdChange,
    handleAttachmentIdChange,
  } = useApiMappingPanel({ field })

  if (isPresentationalField(field.type)) {
    return (
      <p className="text-xs text-fg-muted">
        Este campo solo muestra contenido: no envía ningún valor, así que no se mapea al payload.
      </p>
    )
  }

  return (
    <div className="flex flex-col gap-3">
      <PanelSection
        title="Envío a la API"
        description={isRit ? RIT_DESTINATION_DESCRIPTION : DESTINATION_DESCRIPTION}
      >
        <PayloadDestinationSwitch
          destination={destination}
          isRit={isRit}
          disabledReasons={disabledDestinations}
          onChange={handleDestinationChange}
        />

        {destination === 'excluded' && (
          <p className={HINT_CLASSES}>
            {EXCLUDED_HINT}
            {allowsManualOptions(field) && ` ${OPTIONS_DISCARD_HINT}`}
          </p>
        )}

        {destination === 'contract' && !path && !awaitsGroupArrayPath && (
          <p className={HINT_CLASSES}>{PENDING_PATH_HINT}</p>
        )}

        {destination === 'contract' && group !== null && (
          <p className={NOTE_CLASSES}>
            {awaitsGroupArrayPath
              ? `Este campo vive dentro del grupo repetible “${group.title}”. Elegí primero a qué arreglo del payload corresponde el grupo.`
              : `Este campo se envía una vez por cada ${group.title.toLowerCase()}, dentro de ${group.arrayPath}[].`}
          </p>
        )}

        {destination === 'contract' && !awaitsGroupArrayPath && (
          <>
            <ApiPathSelect
              path={path}
              leaves={leaves}
              isOrphan={isOrphan}
              isHostPath={isHostPath}
              onChange={handlePathChange}
            />

            {isHostPath && (
              <p className={ERROR_CLASSES}>
                Esta ruta la define el aplicativo que recibe el JSON, no el formulario. Reasigná o
                excluí el campo.
              </p>
            )}

            {isOrphan && (
              <p className={ERROR_CLASSES}>
                Esta ruta ya no existe en el objeto de la API. Reasigná o excluí el campo.
              </p>
            )}

            {showTypeMismatch && (
              <p className={WARNING_CLASSES}>
                El tipo del campo ({field.type}) no coincide con el tipo esperado en la API (
                {resolvedType}).
              </p>
            )}
          </>
        )}

        {destination === 'concept' && (
          <>
            <LabeledInput
              id="concept-id"
              label="idConcepto"
              type="number"
              min={1}
              step={1}
              placeholder="Ej. 5"
              value={conceptId ?? ''}
              onChange={(event) => handleConceptIdChange(event.target.value)}
            />

            {conceptKind !== null && (
              <p className={HINT_CLASSES}>
                El id del concepto en la tabla de conceptos del backend. Viaja con tipo{' '}
                <span className="font-semibold">{conceptKind}</span> en{' '}
                <code className="font-mono">{CONCEPT_VALUE_KEY[conceptKind]}</code>.
                {allowsManualOptions(field) &&
                  ' Las opciones viajan por su texto; si lo pasás a Contrato, se descartan.'}
              </p>
            )}

            {conceptId === undefined && (
              <p className={ERROR_CLASSES}>
                Falta el idConcepto: sin él, el formulario no se puede exportar.
              </p>
            )}

            {conceptClash !== null && (
              <p className={ERROR_CLASSES}>
                El campo “{conceptClash.label}” ya usa el idConcepto {conceptId}: dos conceptos con
                el mismo id se pisarían en el backend.
              </p>
            )}
          </>
        )}

        {destination === 'attachment' && (
          <>
            <LabeledInput
              id="attachment-id"
              label="idTipoDocumentoAdjunto"
              type="number"
              min={1}
              step={1}
              placeholder="Ej. 1"
              value={attachmentId ?? ''}
              onChange={(event) => handleAttachmentIdChange(event.target.value)}
            />

            <p className={HINT_CLASSES}>{ATTACHMENT_HINT}</p>

            {attachmentId === undefined && (
              <p className={ERROR_CLASSES}>
                Falta el idTipoDocumentoAdjunto: sin él, el formulario no se puede exportar.
              </p>
            )}

            {attachmentClash !== null && (
              <p className={ERROR_CLASSES}>
                El campo “{attachmentClash.label}” ya usa el idTipoDocumentoAdjunto {attachmentId}:
                el backend no distinguiría los dos archivos.
              </p>
            )}
          </>
        )}
      </PanelSection>

      {isOptionBasedField(field.type) && (
        <FieldDataSourceEditor field={field} candidates={dataSourceCandidates} />
      )}

      {isAskingOptions && (
        <FieldOptionsModal
          fieldTypeLabel={field.label}
          onConfirm={handleOptionsConfirm}
          onCancel={handleOptionsCancel}
        />
      )}
    </div>
  )
}
