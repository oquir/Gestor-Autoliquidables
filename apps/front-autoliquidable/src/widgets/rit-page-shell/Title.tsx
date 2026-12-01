import type { TypesForm } from '@features/switch-tramite';

const Title = ({ typeLabel }: { typeLabel: TypesForm }) => {
    const subtitle = (() => {
        switch (typeLabel) {
            case 'inscripcion':
                return (
                    <>
                        Inscripción de contribuyentes <br /> al Impuesto de Industria y Comercio
                    </>
                );
            case 'actualizacion':
                return (
                    <>
                        Actualización de datos del contribuyente <br /> del Impuesto de Industria y
                        Comercio
                    </>
                );
            case 'cancelacion':
                return (
                    <>
                        Cancelación de la inscripción del contribuyente <br /> del Impuesto de
                        Industria y Comercio
                    </>
                );
            default:
                return (
                    <>
                        Inscripción de contribuyentes <br /> al Impuesto de Industria y Comercio
                    </>
                );
        }
    })();

    return (
        <div className="text-center">
            <h1 className="text-3xl font-medium tracking-wide text-gray-800">
                SECRETARÍA DE HACIENDA
            </h1>
            <p className="text-xl text-gray-600">{subtitle}</p>
        </div>
    );
};

export default Title;
