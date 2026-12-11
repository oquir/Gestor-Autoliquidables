import { useState } from 'react'
import {
  attachmentOwners,
  isAttachmentCapable,
  isValidAttachmentId,
} from '../../lib/fieldAttachment/fieldAttachment'
import {
  conceptKindOf,
  conceptOwners,
  isValidConceptId,
  parseConceptId,
} from '../../lib/fieldConcept/fieldConcept'
import { isOptionBasedField } from '../../lib/fieldOptions/fieldOptions'
import { isRitFormType } from '../../lib/formType/formType'
import { fieldMatchesLeaf } from '../../lib/payloadMapping/payloadMapping'
import {
  flattenSelectableLeaves,
  payloadSchemaFor,
  resolveLeaf,
} from '../../lib/payloadSchema/payloadSchema'
import { findGroupForField, getAllFields, useFormStore } from '../../store/formStore'
import type { CanvasField } from '../../types/field'
import type { ConceptValueKind } from '../../types/fieldConcept'
import type { OptionsSetup } from '../../types/formStoreTypes'
import type { RepeatableGroup } from '../../types/formStructure'
import type { PayloadDestination } from '../../types/payloadMapping'
import type { SchemaLeaf, SchemaNode } from '../../types/payloadSchema'
import { useDependencyCandidates } from '../useDependencyCandidates/useDependencyCandidates'
import {
  ATTACHMENT_IN_GROUP_REASON,
  ATTACHMENT_NOT_FILE_REASON,
  CONCEPT_IN_GROUP_REASON,
} from './useApiMappingPanel.constants'
import type { UseApiMappingPanelParams, UseApiMappingPanelResult } from './useApiMappingPanel.types'
import { destinationOf, offContractBinding } from './useApiMappingPanel.utils'

type OffContractDestination = Exclude<PayloadDestination, 'contract'>

export function useApiMappingPanel({ field }: UseApiMappingPanelParams): UseApiMappingPanelResult {
  const updateFieldApiBinding = useFormStore((state) => state.updateFieldApiBinding)
  const formType = useFormStore((state) => state.setupConfig.formType)
  const formSteps = useFormStore((state) => state.formSteps)
  const introSteps = useFormStore((state) => state.introModal.steps)
  // A que destino iba el campo cuando hubo que pedirle opciones primero.
  const [pendingDestination, setPendingDestination] = useState<OffContractDestination | null>(null)
  const group: RepeatableGroup | null = useFormStore((state) => findGroupForField(state, field.id))
  const binding = field.apiBinding

  const isRit: boolean = isRitFormType(formType)
  const schema: SchemaNode = payloadSchemaFor(formType)
  const destination: PayloadDestination = destinationOf(binding)
  const path = binding?.kind === 'mapped' ? binding.path : ''
  const awaitsGroupArrayPath: boolean = group !== null && group.arrayPath === undefined
  const leaves: SchemaLeaf[] = awaitsGroupArrayPath
    ? []
    : flattenSelectableLeaves(schema, group?.arrayPath)
  const resolvedLeaf: SchemaLeaf | null = path ? resolveLeaf(schema, path) : null
  const resolvedType = resolvedLeaf?.type ?? null
  const isOrphan = Boolean(path) && resolvedLeaf === null
  const isHostPath = Boolean(resolvedLeaf?.providedByHost)
  const showTypeMismatch = Boolean(
    resolvedType && !isHostPath && !fieldMatchesLeaf(field, resolvedType),
  )

  // Los dos lienzos: un campo del modal tambien puede ser concepto o adjunto, y un id repetido se
  // pisa venga de donde venga.
  const allFields: CanvasField[] = getAllFields([
    ...formSteps.flatMap((step) => step.rows),
    ...introSteps.flatMap((step) => step.rows),
  ])
  // Un id invalido (solo llega de un archivo editado a mano) se muestra como faltante, igual que en
  // la revision.
  const conceptId: number | undefined =
    binding?.kind === 'concept' && isValidConceptId(binding.idConcepto)
      ? binding.idConcepto
      : undefined
  const conceptKind: ConceptValueKind | null = conceptKindOf(field.type)
  const conceptClash: CanvasField | null =
    conceptId === undefined
      ? null
      : ((conceptOwners(allFields).get(conceptId) ?? []).find((owner) => owner.id !== field.id) ??
        null)
  const attachmentId: number | undefined =
    binding?.kind === 'attachment' && isValidAttachmentId(binding.idTipoDocumentoAdjunto)
      ? binding.idTipoDocumentoAdjunto
      : undefined
  const attachmentClash: CanvasField | null =
    attachmentId === undefined
      ? null
      : ((attachmentOwners(allFields).get(attachmentId) ?? []).find(
          (owner) => owner.id !== field.id,
        ) ?? null)

  const disabledDestinations: Partial<Record<PayloadDestination, string>> = {}
  if (group !== null) {
    disabledDestinations.concept = CONCEPT_IN_GROUP_REASON
    disabledDestinations.attachment = ATTACHMENT_IN_GROUP_REASON
  }
  // El tipo pesa mas que el grupo: aunque saliera del grupo, seguiria sin poder ser adjunto.
  if (!isAttachmentCapable(field.type)) disabledDestinations.attachment = ATTACHMENT_NOT_FILE_REASON

  const dataSourceCandidates: CanvasField[] = useDependencyCandidates(field.id)

  // Con catalogo declarado no hay opciones que autorar: no abre el modal.
  const needsOptionsSetup: boolean =
    isOptionBasedField(field.type) &&
    (field.options ?? []).length === 0 &&
    field.dataSource === undefined

  function handleDestinationChange(next: PayloadDestination): void {
    if (next === destination) return

    if (next === 'contract') {
      updateFieldApiBinding(field.id, null)
      return
    }

    if (needsOptionsSetup) {
      setPendingDestination(next)
      return
    }

    updateFieldApiBinding(field.id, offContractBinding(next))
  }

  function handleOptionsConfirm(setup: OptionsSetup): void {
    if (pendingDestination !== null) {
      updateFieldApiBinding(field.id, offContractBinding(pendingDestination), setup)
    }
    setPendingDestination(null)
  }

  function handleOptionsCancel(): void {
    setPendingDestination(null)
  }

  function handlePathChange(nextPath: string): void {
    updateFieldApiBinding(field.id, nextPath ? { kind: 'mapped', path: nextPath } : null)
  }

  function handleConceptIdChange(raw: string): void {
    updateFieldApiBinding(field.id, { kind: 'concept', idConcepto: parseConceptId(raw) })
  }

  // Misma lectura que el idConcepto: solo digitos, lo invalido queda ausente.
  function handleAttachmentIdChange(raw: string): void {
    updateFieldApiBinding(field.id, {
      kind: 'attachment',
      idTipoDocumentoAdjunto: parseConceptId(raw),
    })
  }

  return {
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
    isAskingOptions: pendingDestination !== null,
    handleDestinationChange,
    handleOptionsConfirm,
    handleOptionsCancel,
    handlePathChange,
    handleConceptIdChange,
    handleAttachmentIdChange,
  }
}
