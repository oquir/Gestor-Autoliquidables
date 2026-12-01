import { FormProvider } from 'react-hook-form';
import { useCancelWizard } from '@processes/rit-tramite';
import { useThemeContext } from '@shared/providers/theme';
import { WizardShell } from '@widgets/wizard-shell';
import { EntityStep, ContributorStep, FinalStep } from './cancelSteps';

// Mapa de componentes por índice
const STEP_COMPONENTS = [EntityStep, ContributorStep, FinalStep] as const;

const CancelForm = ({ Identity }: { Identity: string }) => {
    const { methods, step, isLastStep, labels, next, back, onSubmit, isLoading } =
        useCancelWizard();
    const { colors } = useThemeContext();

    // Referencia directa al componente usando el índice
    const StepComponent = STEP_COMPONENTS[step];

    return (
        <FormProvider {...methods}>
            <WizardShell
                identity={Identity}
                step={step}
                labels={labels}
                colors={colors}
                isLastStep={isLastStep}
                isLoading={isLoading}
                onBack={back}
                onNext={next}
                onSubmit={methods.handleSubmit(onSubmit)}
            >
                <StepComponent />
            </WizardShell>
        </FormProvider>
    );
};

export default CancelForm;
