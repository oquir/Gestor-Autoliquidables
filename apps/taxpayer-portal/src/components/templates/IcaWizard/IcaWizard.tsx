import { memo } from 'react'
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
  nextIntro,
  backIntro,
  step,
  labels,
  isLastStep,
  isLoading,
  next,
  back,
  onSubmit,
}: IcaWizardProps) => (
  <IcaPageShell>
    <IcaFormOrigin origen={origen} publicacion={publicacion} />
    <WizardShell
      identity={identity}
      step={step}
      labels={labels}
      colors={colors}
      isLastStep={isLastStep}
      isLoading={isLoading}
      onBack={back}
      onNext={next}
      onSubmit={onSubmit}
    >
      <SchemaForm stepIndex={step} />
    </WizardShell>

    {introOpen && <SchemaIntroModal stepIndex={introStep} onNext={nextIntro} onBack={backIntro} />}
  </IcaPageShell>
)

export default memo(IcaWizard)
