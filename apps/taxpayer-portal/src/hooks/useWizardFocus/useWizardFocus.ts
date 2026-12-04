import { useEffect, useRef, useState } from 'react'
import type { FormEvent } from 'react'
import type { StepAdvanceOutcome } from '../../types'
import type {
  Announcement,
  UseWizardFocusParams,
  UseWizardFocusResult,
} from './useWizardFocus.types'
import {
  blockedAnnouncement,
  focusFirstError,
  focusStepTitle,
  introAnnouncement,
  stepAnnouncement,
} from './useWizardFocus.utils'

// El foco y lo que se anuncia al navegar un wizard, calcado del simulador de FormMaker
// (Decisiones.md -> Simulador -> Accessibility, puntos 3 y 4): al cambiar de paso el foco va a su
// titulo, al no poder avanzar va al primer error, y una linea de estado dice donde se esta. No sabe
// de que formulario se trata. Sus manejadores son nuevos en cada render de quien lo usa: eso solo
// pasa al navegar, nunca al escribir (la carcasa va con memo, ver "Rendimiento" en CLAUDE.md).
const useWizardFocus = ({
  introOpen,
  introStep,
  introCount,
  nextIntro,
  backIntro,
  step,
  stepCount,
  next,
  back,
  submit,
}: UseWizardFocusParams): UseWizardFocusResult => {
  const formScopeRef = useRef<HTMLDivElement | null>(null)
  const introScopeRef = useRef<HTMLDivElement | null>(null)
  // Arranca sin vista: tambien al montar el foco va al titulo (o adentro del modal).
  const focusedView = useRef<string | undefined>(undefined)
  const handledErrorFocus = useRef<number>(0)
  // Cambia en cada intento: dos intentos seguidos sin avanzar vuelven a mover el foco.
  const [errorFocus, setErrorFocus] = useState<number>(0)
  // seq alterna un espacio duro: el mismo texto dos veces seguidas no cambiaria el DOM y no se
  // volveria a leer.
  const [announcement, setAnnouncement] = useState<Announcement>({ text: '', seq: 0 })

  const viewKey: string = introOpen ? `intro:${introStep}` : `step:${step}`

  // Al cambiar de paso (o al abrir el modal de entrada) el foco va al titulo de lo que se ve.
  useEffect(() => {
    if (focusedView.current === viewKey) return
    focusedView.current = viewKey
    focusStepTitle(introOpen ? introScopeRef.current : formScopeRef.current)
  }, [viewKey, introOpen])

  // Despues del render que mostro los errores (antes no estan en el DOM). Va despues del efecto
  // del titulo: si el envio salto a otro paso, gana el error.
  useEffect(() => {
    if (errorFocus === handledErrorFocus.current) return
    handledErrorFocus.current = errorFocus
    focusFirstError(introOpen ? introScopeRef.current : formScopeRef.current)
  }, [errorFocus, introOpen])

  function announce(text: string): void {
    setAnnouncement((previous) => ({ text, seq: previous.seq + 1 }))
  }

  // Sin avanzar: el foco va al primer error y se dice cuantos hay.
  function reportBlocked(outcome: StepAdvanceOutcome): boolean {
    if (outcome.kind !== 'blocked') return false
    if (outcome.errorCount > 0) {
      setErrorFocus((previous) => previous + 1)
      announce(blockedAnnouncement(outcome.errorCount))
    }

    return true
  }

  // Los numeros salen de los valores de antes del render: el paso todavia no cambio.
  function handleNextIntro(): void {
    const outcome: StepAdvanceOutcome = nextIntro()
    if (reportBlocked(outcome)) return
    announce(
      outcome.kind === 'closed'
        ? stepAnnouncement(step + 1, stepCount)
        : introAnnouncement(introStep + 2, introCount),
    )
  }

  function handleBackIntro(): void {
    if (introStep === 0) return
    backIntro()
    announce(introAnnouncement(introStep, introCount))
  }

  function handleNext(): void {
    const outcome: StepAdvanceOutcome = next()
    if (reportBlocked(outcome)) return
    announce(stepAnnouncement(step + 2, stepCount))
  }

  function handleBack(): void {
    if (step === 0) return
    back()
    announce(stepAnnouncement(step, stepCount))
  }

  // Un envio que pasa no se anuncia: lo dice el dialogo de exito o de error.
  function handleSubmit(event: FormEvent<HTMLFormElement>): void {
    event.preventDefault()
    reportBlocked(submit())
  }

  return {
    formScopeRef,
    introScopeRef,
    announcement: `${announcement.text}${announcement.seq % 2 === 1 ? ' ' : ''}`,
    handleNextIntro,
    handleBackIntro,
    handleNext,
    handleBack,
    handleSubmit,
  }
}

export default useWizardFocus
