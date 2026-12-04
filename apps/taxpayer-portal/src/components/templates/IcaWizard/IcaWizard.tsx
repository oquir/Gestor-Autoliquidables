import { memo } from 'react'
import useWizardFocus from '../../../hooks/useWizardFocus'
import { IcaFormOrigin } from '../../organisms'
import SchemaForm from '../../organisms/schema-form/SchemaForm'
import SchemaIntroModal from '../../organisms/schema-form/SchemaIntroModal'
import IcaPageShell from '../IcaPageShell'
import WizardShell from '../WizardShell'
import type { IcaWizardProps } from './IcaWizard.types'

// La pantalla del ICA ya cargada: la carcasa, de donde salio el formulario, el asistente y el modal
// de entrada. Con memo: al escribir cambia solo la api del formulario, que el renderer lee del
// contexto, asi que esta carcasa no se vuelve a dibujar con cada tecla (docs/Rendimiento.md).
const IcaWizard = ({
  identity,
  colors,
  origen,
  publicacion,
  introOpen,
  introStep,
  introCount,
  nextIntro,
  backIntro,
  step,
  labels,
  isLastStep,
  isLoading,
  next,
  back,
  submit,
}: IcaWizardProps) => {
  const {
    formScopeRef,
    introScopeRef,
    announcement,
    handleNextIntro,
    handleBackIntro,
    handleNext,
    handleBack,
    handleSubmit,
  } = useWizardFocus({
    introOpen,
    introStep,
    introCount,
    nextIntro,
    backIntro,
    step,
    stepCount: labels.length,
    next,
    back,
    submit,
  })

  return (
    <IcaPageShell>
      {/* Con el modal de entrada abierto, lo de atras queda inerte: ni Tab ni el lector llegan. */}
      <div ref={formScopeRef} inert={introOpen} className="contents">
        <IcaFormOrigin origen={origen} publicacion={publicacion} />
        <WizardShell
          identity={identity}
          step={step}
          labels={labels}
          colors={colors}
          isLastStep={isLastStep}
          isLoading={isLoading}
          onBack={handleBack}
          onNext={handleNext}
          onSubmit={handleSubmit}
        >
          <SchemaForm stepIndex={step} />
        </WizardShell>
      </div>

      {introOpen && (
        <div ref={introScopeRef}>
          <SchemaIntroModal
            stepIndex={introStep}
            onNext={handleNextIntro}
            onBack={handleBackIntro}
          />
        </div>
      )}

      <p role="status" className="sr-only">
        {announcement}
      </p>
    </IcaPageShell>
  )
}

export default memo(IcaWizard)
