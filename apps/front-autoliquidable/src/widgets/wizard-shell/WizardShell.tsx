import { StepperBar, TitleStep } from '@shared/ui/navigation';
import { Loader } from '@shared/ui/feedback';
import { Footer } from '@shared/ui/wizard-actions';
import Header from './Header';
import type { WizardShellProps } from './types';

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
                <fieldset className="card flex flex-col gap-6 rounded-lg bg-white p-6 sm:rounded-lg">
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
    );
};

export default WizardShell;
