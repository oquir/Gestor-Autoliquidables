import { useEffect, useId, useRef, useState } from 'react'
import { Refresh } from 'reicon-react'
import { useLayoutMode } from '../../../../hooks'
import { usePreviewNavigation } from '../../../../hooks/usePreviewNavigation'
import type { PreviewAdvanceOutcome } from '../../../../types'
import { PreviewStep } from '../PreviewStep'
import { PreviewStepList } from '../PreviewStepList'
import {
  HIDDEN_ON_PHONE_CLASSES,
  INTRO_FOOTER_CLASSES,
  INTRO_OVERLAY_CLASSES,
  INTRO_PANEL_CLASSES,
  NAV_BUTTON_CLASSES,
  NAV_FOOTER_CLASSES,
  PRIMARY_BUTTON_CLASSES,
  RESTART_ANNOUNCEMENT,
  RESTART_BUTTON_CLASSES,
  SUBMITTED_ANNOUNCEMENT,
  SUBMITTED_CLASSES,
} from './PreviewForm.constants'
import type { ErrorFocusRequest, PreviewFormProps } from './PreviewForm.types'
import {
  blockedAnnouncement,
  focusFirstError,
  focusStepTitle,
  handleEnterKey,
  introAnnouncement,
  labelEnterKeys,
  stepAnnouncement,
} from './PreviewForm.utils'
import {
  ENTER_FADE_CLASSES,
  ENTER_MODAL_CLASSES,
  ENTER_POP_CLASSES,
  ENTER_RISE_CLASSES,
  ENTER_STEP_BACK_CLASSES,
  ENTER_STEP_FORWARD_CLASSES,
  PREVIEW_FORM_CONTAINER_CLASSES,
} from '../../../../constants'

export function PreviewForm({ preview, freeNavigation, inspect = false }: PreviewFormProps) {
  const navigation = usePreviewNavigation(preview, freeNavigation)
  const isPhone: boolean = useLayoutMode() === 'phone'
  const cardRef = useRef<HTMLDivElement | null>(null)
  const stepScopeRef = useRef<HTMLDivElement | null>(null)
  const introScopeRef = useRef<HTMLDivElement | null>(null)
  const introTitleId: string = useId()
  // Lo que se ve: un paso del modal de entrada o uno del formulario.
  const viewKey: string | undefined = navigation.showIntro
    ? `intro:${navigation.introStep?.stepId}`
    : navigation.step?.stepId
  const shownView = useRef<string | undefined>(viewKey)
  // Arranca sin vista: tambien al abrir el simulador el foco va al titulo (o adentro del modal).
  const focusedView = useRef<string | undefined>(undefined)
  const coveredOnPhone: string = navigation.showIntro ? HIDDEN_ON_PHONE_CLASSES : ''
  // Lo que se anuncia al lector de pantalla. seq alterna un espacio duro: el mismo texto dos veces
  // seguidas no cambiaria el DOM y no se volveria a leer.
  const [announcement, setAnnouncement] = useState<{ text: string; seq: number }>({
    text: '',
    seq: 0,
  })
  const [errorFocus, setErrorFocus] = useState<ErrorFocusRequest | null>(null)

  // Con el pie pegado abajo se avanza desde el final del paso: el siguiente tiene que empezar arriba.
  useEffect(() => {
    if (shownView.current === viewKey) return
    shownView.current = viewKey
    if (isPhone) cardRef.current?.scrollIntoView({ block: 'start' })
  }, [viewKey, isPhone])

  // Al cambiar de paso (o al abrir el modal de entrada) el foco va al titulo de lo que se ve.
  useEffect(() => {
    if (focusedView.current === viewKey) return
    focusedView.current = viewKey
    focusStepTitle(navigation.showIntro ? introScopeRef.current : stepScopeRef.current, isPhone)
  }, [viewKey, isPhone, navigation.showIntro])

  // Despues del render que mostro los errores: antes no estan en el DOM.
  useEffect(() => {
    if (!errorFocus) return
    focusFirstError(errorFocus.scope === 'intro' ? introScopeRef.current : stepScopeRef.current)
  }, [errorFocus])

  // Sin dependencias a proposito: un campo que aparece o se esconde cambia cual es el ultimo.
  useEffect(() => {
    labelEnterKeys(stepScopeRef.current)
    labelEnterKeys(introScopeRef.current)
  })

  function announce(text: string): void {
    setAnnouncement((previous) => ({ text, seq: previous.seq + 1 }))
  }

  // Sin avanzar: el foco va al primer error y se dice cuantos hay.
  function reportBlocked(
    outcome: PreviewAdvanceOutcome,
    scope: ErrorFocusRequest['scope'],
  ): boolean {
    if (outcome.kind !== 'blocked') return false
    if (outcome.errorCount > 0) {
      setErrorFocus((previous) => ({ scope, attempt: (previous?.attempt ?? 0) + 1 }))
      announce(blockedAnnouncement(outcome.errorCount))
    }
    return true
  }

  function handleAdvance(): void {
    const outcome: PreviewAdvanceOutcome = navigation.advance()
    if (reportBlocked(outcome, 'step')) return
    announce(
      outcome.kind === 'submitted'
        ? SUBMITTED_ANNOUNCEMENT
        : stepAnnouncement(navigation.stepNumber + 1, navigation.stepCount),
    )
  }

  function handleBack(): void {
    navigation.goBack()
    announce(stepAnnouncement(navigation.stepNumber - 1, navigation.stepCount))
  }

  function handleAdvanceIntro(): void {
    const outcome: PreviewAdvanceOutcome = navigation.advanceIntro()
    if (reportBlocked(outcome, 'intro')) return
    announce(
      outcome.kind === 'closed'
        ? stepAnnouncement(navigation.stepNumber, navigation.stepCount)
        : introAnnouncement(navigation.introNumber + 1, navigation.introCount),
    )
  }

  function handleRestart(): void {
    navigation.restart()
    announce(RESTART_ANNOUNCEMENT)
  }

  // Navegacion libre: salta sin validar
  function handleJump(index: number): void {
    const target: number | null = navigation.goToStep(index)
    if (target !== null) announce(stepAnnouncement(target, navigation.stepCount))
  }

  function handleOpenIntro(): void {
    const target: number | null = navigation.openIntro()
    if (target !== null) announce(introAnnouncement(target, navigation.introCount))
  }

  return (
    <div
      ref={cardRef}
      className={`${PREVIEW_FORM_CONTAINER_CLASSES} relative min-w-0 scroll-mt-4 rounded-lg border border-border bg-surface p-6`}
    >
      <p role="status" className="sr-only">
        {announcement.text}
        {announcement.seq % 2 === 1 ? ' ' : ''}
      </p>

      {freeNavigation && !navigation.showIntro && (
        <PreviewStepList
          steps={preview.model.steps}
          currentStepId={navigation.step?.stepId}
          hasIntro={preview.model.hasIntroModal}
          onJump={handleJump}
          onOpenIntro={handleOpenIntro}
        />
      )}

      {/* Con el modal de entrada abierto, lo de atras queda inerte: ni Tab ni el lector llegan. */}
      {navigation.step ? (
        <div
          key={navigation.step.stepId}
          ref={stepScopeRef}
          inert={navigation.showIntro}
          onKeyDown={handleEnterKey}
          className={`${
            navigation.direction === 'back' ? ENTER_STEP_BACK_CLASSES : ENTER_STEP_FORWARD_CLASSES
          } ${coveredOnPhone}`}
        >
          <PreviewStep step={navigation.step} preview={preview} inspect={inspect} />
        </div>
      ) : (
        <p className={coveredOnPhone}>Sin pasos.</p>
      )}

      <footer inert={navigation.showIntro} className={`${NAV_FOOTER_CLASSES} ${coveredOnPhone}`}>
        {navigation.submitted && (
          <span
            className={`${SUBMITTED_CLASSES} w-full text-center sm:hidden ${ENTER_POP_CLASSES}`}
          >
            Formulario válido · el payload está listo
          </span>
        )}
        <div className="flex items-center gap-2">
          <button
            type="button"
            disabled={navigation.isFirstStep}
            onClick={handleBack}
            className={NAV_BUTTON_CLASSES}
          >
            Anterior
          </button>
          <span className="text-[11px] text-fg-subtle">
            Paso {navigation.stepNumber} de {navigation.stepCount}
          </span>
        </div>

        <div className="flex items-center gap-2">
          {navigation.submitted && (
            <span className={`${SUBMITTED_CLASSES} max-sm:hidden ${ENTER_POP_CLASSES}`}>
              Formulario válido · el payload está listo
            </span>
          )}
          <button type="button" onClick={handleRestart} className={RESTART_BUTTON_CLASSES}>
            <Refresh size={16} aria-hidden className="sm:hidden" />
            <span className="max-sm:sr-only">Reiniciar</span>
          </button>
          <button type="button" onClick={handleAdvance} className={PRIMARY_BUTTON_CLASSES}>
            {navigation.isLastStep ? 'Enviar' : 'Siguiente'}
          </button>
        </div>
      </footer>

      {navigation.showIntro && (
        <div className={`${INTRO_OVERLAY_CLASSES} ${ENTER_FADE_CLASSES}`}>
          <div
            ref={introScopeRef}
            role="dialog"
            aria-modal="true"
            aria-labelledby={introTitleId}
            onKeyDown={handleEnterKey}
            className={`${INTRO_PANEL_CLASSES} ${ENTER_MODAL_CLASSES}`}
          >
            {navigation.introStep && (
              <div key={navigation.introStep.stepId} className={ENTER_RISE_CLASSES}>
                <PreviewStep
                  step={navigation.introStep}
                  preview={preview}
                  titleId={introTitleId}
                  inspect={inspect}
                />
              </div>
            )}
            <div className={INTRO_FOOTER_CLASSES}>
              <span className="text-[11px] text-fg-subtle">
                Modal de entrada · {navigation.introNumber} de {navigation.introCount}
              </span>
              <button type="button" onClick={handleAdvanceIntro} className={PRIMARY_BUTTON_CLASSES}>
                {navigation.isLastIntroStep ? 'Ir al formulario' : 'Continuar'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
