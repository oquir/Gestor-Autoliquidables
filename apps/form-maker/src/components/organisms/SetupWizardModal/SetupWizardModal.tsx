import { DECLARATION_FORM_TYPES, RIT_CARD, RIT_FORM_TYPES } from '../../../constants/formType'
import { useProjectImport } from '../../../hooks/useProjectImport/useProjectImport'
import { useSetupWizard } from '../../../hooks/useSetupWizard/useSetupWizard'
import { Button } from '../../atoms/Button/Button'
import { ModalShell } from '../../atoms/ModalShell/ModalShell'
import { WizardFooterActions } from '../../atoms/WizardFooterActions/WizardFooterActions'
import { BinaryChoiceToggle } from '../../molecules/BinaryChoiceToggle/BinaryChoiceToggle'
import { LabeledInput } from '../../molecules/LabeledInput/LabeledInput'
import { ProjectFilePicker } from '../../molecules/ProjectFilePicker/ProjectFilePicker'
import { SelectableOptionCard } from '../../molecules/SelectableOptionCard/SelectableOptionCard'
import type { SetupWizardModalProps } from './SetupWizardModal.types'

export function SetupWizardModal({ draftWasInvalid = false }: SetupWizardModalProps) {
  const {
    step,
    selection,
    ritFormType,
    hasIntroModal,
    introModalSteps,
    canProceed,
    canFinish,
    setSelection,
    setRitFormType,
    setHasIntroModal,
    setIntroModalSteps,
    goNext,
    goBack,
    handleFinish,
  } = useSetupWizard()
  const { fileName, result, summary, isReading, canOpen, pickFile, openProject } =
    useProjectImport()

  return (
    <ModalShell
      maxWidthClassName="max-w-lg"
      title={
        <>
          {step === 1 && 'Tipo de formulario'}
          {step === 'rit' && 'Trámite del RIT'}
          {step === 2 && 'Modal de entrada'}
          {step === 'import' && 'Cargar formulario'}
        </>
      }
      footer={
        <>
          {step === 1 && (
            <WizardFooterActions justify="end">
              <Button
                variant="primary"
                disabled={!canProceed}
                onClick={goNext}
                className="px-4 py-1.5 text-sm hover:cursor-pointer"
              >
                Siguiente
              </Button>
            </WizardFooterActions>
          )}

          {step === 'rit' && (
            <WizardFooterActions justify="between">
              <Button
                variant="ghost"
                onClick={goBack}
                className="px-4 py-1.5 text-sm hover:cursor-pointer"
              >
                Atrás
              </Button>
              <Button
                variant="primary"
                disabled={!canProceed}
                onClick={goNext}
                className="px-4 py-1.5 text-sm hover:cursor-pointer"
              >
                Crear proyecto
              </Button>
            </WizardFooterActions>
          )}

          {step === 2 && (
            <WizardFooterActions justify="between">
              <Button
                variant="ghost"
                onClick={goBack}
                className="px-4 py-1.5 text-sm hover:cursor-pointer"
              >
                Atrás
              </Button>
              <Button
                variant="primary"
                disabled={!canFinish}
                onClick={handleFinish}
                className="px-4 py-1.5 text-sm hover:cursor-pointer"
              >
                Crear proyecto
              </Button>
            </WizardFooterActions>
          )}

          {step === 'import' && (
            <WizardFooterActions justify="between">
              <Button
                variant="ghost"
                onClick={goBack}
                className="px-4 py-1.5 text-sm hover:cursor-pointer"
              >
                Atrás
              </Button>
              <Button
                variant="primary"
                disabled={!canOpen}
                onClick={openProject}
                className="px-4 py-1.5 text-sm hover:cursor-pointer"
              >
                Abrir proyecto
              </Button>
            </WizardFooterActions>
          )}
        </>
      }
    >
      {draftWasInvalid && (
        <div className="rounded border border-red-200 bg-red-50 px-3 py-2 dark:border-red-500/40 dark:bg-red-500/10">
          <p className="text-[11px] font-medium text-red-700 dark:text-red-400">
            El borrador guardado no tenía una estructura válida y se descartó.
          </p>
          <p className="mt-1 text-[11px] text-red-600 dark:text-red-400">
            Pasa cuando el almacenamiento del navegador se edita a mano o quedó de una versión
            anterior del builder. Se empieza de cero para no cargar un proyecto corrupto.
          </p>
        </div>
      )}

      {step === 1 && (
        <div className="flex flex-col gap-2">
          {DECLARATION_FORM_TYPES.map((option) => (
            <SelectableOptionCard
              key={option.value}
              label={option.label}
              description={option.description}
              selected={selection === option.value}
              onClick={() => setSelection(option.value)}
            />
          ))}

          <SelectableOptionCard
            label={RIT_CARD.label}
            description={RIT_CARD.description}
            selected={selection === 'rit'}
            onClick={() => setSelection('rit')}
          />

          <div className="mt-2 flex flex-col border-t border-slate-200 pt-4 dark:border-neutral-700">
            <SelectableOptionCard
              label="Cargar formulario"
              description="Abre un JSON exportado desde el builder para seguir editándolo."
              selected={selection === 'import'}
              onClick={() => setSelection('import')}
            />
          </div>
        </div>
      )}

      {step === 'rit' && (
        <div className="flex flex-col gap-2">
          <p className="text-sm text-slate-600 dark:text-neutral-300">
            Cada municipio tiene un formulario por trámite. ¿Cuál vas a construir?
          </p>
          {RIT_FORM_TYPES.map((option) => (
            <SelectableOptionCard
              key={option.value}
              label={option.label}
              description={option.description}
              selected={ritFormType === option.value}
              onClick={() => setRitFormType(option.value)}
            />
          ))}
        </div>
      )}

      {step === 2 && (
        <>
          <p className="text-sm text-slate-600 dark:text-neutral-300">
            ¿El formulario compilado requerirá un modal introductorio para el usuario final?
          </p>
          <BinaryChoiceToggle value={hasIntroModal} onChange={setHasIntroModal} />

          {hasIntroModal && (
            <LabeledInput
              id="intro-modal-steps"
              label="Cantidad de pasos del modal"
              type="number"
              min={1}
              value={introModalSteps}
              onChange={(event) => setIntroModalSteps(Number(event.target.value))}
            />
          )}
        </>
      )}

      {step === 'import' && (
        <ProjectFilePicker
          fileName={fileName}
          result={result}
          summary={summary}
          isReading={isReading}
          onPick={pickFile}
        />
      )}
    </ModalShell>
  )
}
