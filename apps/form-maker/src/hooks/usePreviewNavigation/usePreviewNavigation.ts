import { useState } from 'react'
import { stepErrorKeys } from '../../lib/formRuntime/formRuntime.utils'
import type { ExportedStep } from '../../types/exportForm'
import type { FormPreviewApi, PreviewAdvanceOutcome } from '../../types/formPreview'
import type { UsePreviewNavigationResult } from './usePreviewNavigation.types'

// Recorrido del simulador: paso actual, modal de entrada y envio. No valida por su cuenta: pide
// revelar los errores del paso y solo avanza si quedo limpio.
export function usePreviewNavigation(
  preview: FormPreviewApi,
  freeNavigation: boolean,
): UsePreviewNavigationResult {
  const [introOpen, setIntroOpen] = useState<boolean>(true)
  const [introIndex, setIntroIndex] = useState<number>(0)
  const [stepIndex, setStepIndex] = useState<number>(0)
  const [submitted, setSubmitted] = useState<boolean>(false)
  const [direction, setDirection] = useState<'forward' | 'back'>('forward')

  // Un paso oculto no se navega, pero sus campos siguen en el modelo: calculan y viajan igual.
  const steps: ExportedStep[] = preview.model.steps.filter((s) => !s.hidden)
  const introSteps: ExportedStep[] = preview.model.introSteps
  // Si borran pasos en el lienzo el indice puede quedar mas alto que la lista.
  const current: number = Math.max(0, Math.min(stepIndex, steps.length - 1))
  const step: ExportedStep | undefined = steps[current]
  const isLastStep: boolean = current >= steps.length - 1

  // Revela los errores de esas claves y cuenta los que hay. Los errores son en vivo (el panel de
  // resultados los muestra todos): la cuenta no espera al render.
  function check(keys: string[]): PreviewAdvanceOutcome | null {
    if (preview.validateKeys(keys)) return null

    return {
      kind: 'blocked',
      errorCount: keys.filter((key) => preview.errors[key] !== undefined).length,
    }
  }

  function advance(): PreviewAdvanceOutcome {
    if (!step) return { kind: 'blocked', errorCount: 0 }
    setSubmitted(false)
    const blocked: PreviewAdvanceOutcome | null = check(stepErrorKeys(step, preview.snapshot))
    if (blocked) return blocked

    if (isLastStep) {
      setSubmitted(true)
      return { kind: 'submitted' }
    }

    setDirection('forward')
    setStepIndex(current + 1)
    return { kind: 'moved' }
  }

  function goBack(): void {
    setSubmitted(false)
    setDirection('back')
    setStepIndex(current - 1)
  }

  // Navegacion libre: cambia al paso pedido sin validar ni revelar errores. index es la posicion en model.steps.
  function goToStep(index: number): number | null {
    if (!freeNavigation) return null
    const target: ExportedStep | undefined = preview.model.steps[index]
    if (!target || target.hidden) return null
    const next: number = steps.findIndex((candidate) => candidate.stepId === target.stepId)
    if (next === -1 || next === current) return null

    setSubmitted(false)
    setDirection(next > current ? 'forward' : 'back')
    setStepIndex(next)
    return next + 1
  }

  // Reabre el modal de entrada, sin validar.
  function openIntro(index: number = 0): number | null {
    if (!freeNavigation || !preview.model.hasIntroModal || introSteps.length === 0) return null
    const next: number = Math.max(0, Math.min(index, introSteps.length - 1))

    setSubmitted(false)
    setIntroIndex(next)
    setIntroOpen(true)
    return next + 1
  }

  function advanceIntro(): PreviewAdvanceOutcome {
    const introStep: ExportedStep | undefined = introSteps[introIndex]
    const blocked: PreviewAdvanceOutcome | null = introStep
      ? check(stepErrorKeys(introStep, preview.snapshot))
      : null
    if (blocked) return blocked

    if (introIndex < introSteps.length - 1) {
      setIntroIndex(introIndex + 1)
      return { kind: 'moved' }
    }

    setIntroOpen(false)
    return { kind: 'closed' }
  }

  function restart(): void {
    preview.reset()
    setDirection('forward')
    setStepIndex(0)
    setIntroIndex(0)
    setIntroOpen(true)
    setSubmitted(false)
  }

  return {
    step,
    stepNumber: current + 1,
    stepCount: steps.length,
    isFirstStep: current === 0,
    isLastStep,
    submitted,
    direction,
    showIntro: preview.model.hasIntroModal && introOpen,
    introStep: introSteps[introIndex],
    introNumber: introIndex + 1,
    introCount: introSteps.length,
    isLastIntroStep: introIndex >= introSteps.length - 1,
    advance,
    goBack,
    openIntro,
    goToStep,
    advanceIntro,
    restart,
  }
}
