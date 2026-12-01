import { FormProvider } from 'react-hook-form';
import {
    EntityStep,
    ContributorStep,
    DirectionStep,
    EconomicActivityStep,
    LegalRepresentativeStep,
    FinalStep,
} from './inscriptionSteps';
import { useInscriptionWizard } from '@processes/rit-tramite';
import { useThemeContext } from '@shared/providers/theme';
import { WizardShell } from '@widgets/wizard-shell';

// Mapa de componentes por índice - evita re-renders innecesarios
const STEP_COMPONENTS = [
    EntityStep,
    ContributorStep,
    DirectionStep,
    EconomicActivityStep,
    LegalRepresentativeStep,
    FinalStep,
] as const;

const InscriptionForm = ({ Identity }: { Identity: string }) => {
    const { methods, step, isLastStep, labels, next, back, onSubmit, isLoading } =
        useInscriptionWizard();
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

export default InscriptionForm;
