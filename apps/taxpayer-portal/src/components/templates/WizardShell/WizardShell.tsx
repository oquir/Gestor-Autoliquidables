import { Footer, StepperBar } from '../../molecules'
import { Header, Loader, TitleStep } from '../../atoms'
import type { WizardShellProps } from './WizardShell.types'

const WizardShell = ({
  identity,
  step,
  labels,
  colors,
  isLastStep,
  isLoading,
  onBack,
  onNext,
  onSubmit,
  children,
}: WizardShellProps) => {
  return (
    <>
      <form onSubmit={onSubmit} className="flex flex-col gap-8">
        {/* min-w-0: un fieldset trae min-inline-size: min-content y crecería hasta su contenido más ancho. */}
        <fieldset className="card flex min-w-0 flex-col gap-6 rounded-lg bg-white p-6 sm:rounded-lg">
          <legend className="sr-only">{identity}</legend>
          <Header className="flex justify-center text-xl font-bold" identity={identity} />

          <StepperBar current={step} labels={labels} colors={colors} />
          <TitleStep current={step} labels={labels} colors={colors} />

          {children}
        </fieldset>
        <Footer step={step} isLastStep={isLastStep} back={onBack} next={onNext} />
      </form>
      {isLoading && <Loader colors={colors} />}
    </>
  )
}

export default WizardShell
