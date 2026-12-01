import { useDataListMunContext } from '@entities/catalog';
import { useEntityContext } from '@entities/municipality';
import { useIcaDeclaracion } from '@processes/ica-declaracion';
import { ERROR_CONTENT, ERROR_TYPES } from '@shared/config';
import { useThemeContext } from '@shared/providers/theme';
import { Loader, SkeletonButton, SkeletonForm } from '@shared/ui/feedback';
import { SchemaForm, SchemaIntroModal } from '@widgets/schema-form';
import { WizardShell } from '@widgets/wizard-shell';
import IcaNotice from './IcaNotice';
import IcaPageShell from './IcaPageShell';

const IDENTIDAD: string = 'Declaración de Industria y Comercio';

// La pantalla no sabe que campos existen: solo compone la carcasa del wizard con el renderer.
const ICAForm = () => {
    const { colors } = useThemeContext();
    const {
        loading: entidadCargando,
        status: entidadStatus,
        error: entidadError,
        codigo,
    } = useEntityContext();
    const { loading: catalogosCargando } = useDataListMunContext();
    const ica = useIcaDeclaracion();

    // El municipio se resuelve primero: sin el, el schema ni se pide y el esqueleto giraria para siempre.
    const errorEntidad: keyof typeof ERROR_CONTENT | null = (() => {
        if (entidadStatus !== 'error' || entidadCargando) return null;
        if (entidadError === ERROR_TYPES.NO_CODE && codigo === null) return 'NO_CODE';
        if (entidadError === ERROR_TYPES.NOT_REGISTERED && codigo !== null) return 'NOT_REGISTERED';
        if (entidadError) return 'UNEXPECTED_ERROR';

        return null;
    })();

    if (errorEntidad) {
        return (
            <IcaPageShell>
                <IcaNotice
                    title={ERROR_CONTENT[errorEntidad].title}
                    description={ERROR_CONTENT[errorEntidad].description}
                />
            </IcaPageShell>
        );
    }

    const cargando: boolean =
        entidadCargando || catalogosCargando || ica.status === 'idle' || ica.status === 'loading';

    if (cargando) {
        return (
            <IcaPageShell>
                <SkeletonForm colors={colors} />
                <div className="mt-8 flex items-center justify-center gap-4">
                    <SkeletonButton className="w-24" colors={colors} />
                    <SkeletonButton className="w-32" colors={colors} />
                </div>
                <Loader colors={colors} />
            </IcaPageShell>
        );
    }

    // Sin el JSON no hay ni esqueleto de campos que dibujar, porque no se sabe cuales son.
    if (ica.status === 'error') {
        return (
            <IcaPageShell>
                <IcaNotice
                    title="No fue posible cargar la declaración"
                    description={ica.error ?? 'Intente nuevamente en unos minutos.'}
                />
            </IcaPageShell>
        );
    }

    return (
        <IcaPageShell>
            <WizardShell
                identity={IDENTIDAD}
                step={ica.step}
                labels={ica.labels}
                colors={colors}
                isLastStep={ica.isLastStep}
                isLoading={ica.isLoading}
                onBack={ica.back}
                onNext={ica.next}
                onSubmit={ica.onSubmit}
            >
                <SchemaForm api={ica.schema} stepIndex={ica.step} />
            </WizardShell>

            {ica.introOpen && (
                <SchemaIntroModal
                    api={ica.schema}
                    stepIndex={ica.introStep}
                    onNext={ica.nextIntro}
                    onBack={ica.backIntro}
                />
            )}
        </IcaPageShell>
    );
};

export default ICAForm;
