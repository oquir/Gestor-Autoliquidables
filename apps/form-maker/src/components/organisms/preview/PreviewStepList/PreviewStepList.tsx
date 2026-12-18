import { useEffect, useRef } from 'react'
import { Tooltip } from '../../../atoms'
import {
  INTRO_BUTTON_CLASSES,
  STEP_BUTTON_CLASSES,
  STEP_BUTTON_CURRENT_CLASSES,
  STEP_LIST_CLASSES,
  STEP_LIST_ITEMS_CLASSES,
} from './PreviewStepList.constants'
import type { PreviewStepListProps } from './PreviewStepList.types'
import type { ExportedStep } from '../../../../types'

// Lista de pasos del simulador, solo con navegacion libre y el modal de entrada cerrado
export function PreviewStepList({
  steps,
  currentStepId,
  hasIntro,
  onJump,
  onOpenIntro,
}: PreviewStepListProps) {
  const currentRef = useRef<HTMLButtonElement | null>(null)

  // el numero que se pinta es el del recorrido visible
  const visible: { step: ExportedStep; index: number }[] = steps
    .map((step, index) => ({ step, index }))
    .filter(({ step }) => !step.hidden)

  useEffect(() => {
    currentRef.current?.scrollIntoView({ block: 'nearest', inline: 'nearest' })
  }, [currentStepId])

  return (
    <nav aria-label="Pasos del formulario" className={STEP_LIST_CLASSES}>
      <ol className={STEP_LIST_ITEMS_CLASSES}>
        {hasIntro && (
          <li>
            <button type="button" onClick={onOpenIntro} className={INTRO_BUTTON_CLASSES}>
              Modal de entrada
            </button>
          </li>
        )}
        {visible.map(({ step, index }, position) => (
          <li key={step.stepId}>
            <Tooltip content={step.title}>
              <button
                ref={step.stepId === currentStepId ? currentRef : null}
                type="button"
                onClick={() => onJump(index)}
                aria-label={step.title}
                aria-current={step.stepId === currentStepId ? 'step' : undefined}
                className={`${STEP_BUTTON_CLASSES} ${
                  step.stepId === currentStepId ? STEP_BUTTON_CURRENT_CLASSES : ''
                }`}
              >
                {position + 1}
              </button>
            </Tooltip>
          </li>
        ))}
      </ol>
    </nav>
  )
}
