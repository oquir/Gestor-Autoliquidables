import { useEffect, useMemo, useRef, useState } from 'react'
import { ATTACHMENTS_PAYLOAD_KEY, CONCEPTS_PAYLOAD_KEY } from '../../constants'
import { copyTextOrWarn, isPresentationalField, isRitFormType, payloadSchemaFor } from '../../lib'
import {
  buildMappingTree,
  findOrphanBindings,
  summarizeAttachments,
  summarizeConcepts,
  toPlainSummary,
} from '../../lib'
import { getAllFields, useFormStore } from '../../store'
import type { CanvasField, SchemaNode } from '../../types'
import type { CanvasRow } from '../../types'
import type { JsonNode } from '../../types'
import type { MappingNode, OrphanBinding } from '../../types'
import type { UsePayloadPreviewCanvasResult } from './usePayloadPreviewCanvas.types'

export function usePayloadPreviewCanvas(): UsePayloadPreviewCanvasResult {
  const formType = useFormStore((state) => state.setupConfig.formType)
  const formSteps = useFormStore((state) => state.formSteps)
  const introSteps = useFormStore((state) => state.introModal.steps)
  const [copied, setCopied] = useState<boolean>(false)
  const timeoutRef = useRef<number | null>(null)

  useEffect(() => {
    return () => {
      if (timeoutRef.current !== null) window.clearTimeout(timeoutRef.current)
    }
  }, [])

  const { summaryJson, orphanBindings } = useMemo(() => {
    const allRows: CanvasRow[] = [
      ...formSteps.flatMap((step) => step.rows),
      ...introSteps.flatMap((step) => step.rows),
    ]
    const allFields: CanvasField[] = getAllFields(allRows).filter(
      (field) => !isPresentationalField(field.type),
    )
    const schema: SchemaNode = payloadSchemaFor(formType)
    const mappingTree: MappingNode = buildMappingTree(schema, allFields)
    const orphans: OrphanBinding[] = findOrphanBindings(schema, allFields)
    // La lista de conceptos (declaraciones) o de adjuntos (RIT) va al final de la raiz, donde la
    // manda el consumidor.
    const summary: JsonNode = {
      ...(toPlainSummary(mappingTree) as { [key: string]: JsonNode }),
      ...(isRitFormType(formType)
        ? { [ATTACHMENTS_PAYLOAD_KEY]: summarizeAttachments(allFields) }
        : { [CONCEPTS_PAYLOAD_KEY]: summarizeConcepts(allFields) }),
    }

    return {
      summaryJson: JSON.stringify(summary, null, 2),
      orphanBindings: orphans,
    }
  }, [formType, formSteps, introSteps])

  const handleCopy = async (): Promise<void> => {
    if (!(await copyTextOrWarn(summaryJson))) return
    setCopied(true)

    if (timeoutRef.current !== null) window.clearTimeout(timeoutRef.current)
    timeoutRef.current = window.setTimeout(() => setCopied(false), 1500)
  }

  return {
    summaryJson,
    orphanBindings,
    copied,
    handleCopy,
  }
}
