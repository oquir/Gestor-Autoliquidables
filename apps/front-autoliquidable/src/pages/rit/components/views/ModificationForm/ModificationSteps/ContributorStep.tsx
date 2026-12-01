import { useWatch } from 'react-hook-form';
import { useDataListMunContext } from '@entities/catalog';
import { TypeIdentityPerson } from '../../../forms';
import { Select, TextInput } from '@shared/ui/base';

const ContributorStep = () => {
    const { documents, loading } = useDataListMunContext();

    const tipoDocumento = useWatch({ name: 'tipoDocumento' });
    const isNIT = tipoDocumento === '2';

    return (
        <section
            className={`grid items-end gap-x-4 gap-y-2 ${isNIT ? 'sm:grid-cols-4' : 'sm:grid-cols-2'}`}
        >
            {/* Tipo Documento */}
            <Select
                name="tipoDocumento"
                label="Tipo de Documento"
                rules={{
                    required: 'Selecciona un tipo de documento',
                }}
                disabled={loading}
                required
            >
                <option value="">Selecciona un tipo de documento</option>
                {documents.map((doc) => (
                    <option key={doc.idTipoDocumento} value={doc.idTipoDocumento}>
                        {doc.tipoDocumento}
                    </option>
                ))}
            </Select>

            {/* Número Documento */}
            <TextInput
                name="numeroDocumento"
                label={isNIT ? 'NIT' : 'Número de Identificación'}
                className={isNIT ? 'sm:col-span-2' : ''}
                placeholder={isNIT ? 'Ej: 900123456' : 'Ej: 1002457896'}
                rules={{
                    required: 'El Numero de documento es obligatorio',
                    pattern: {
                        value: /^[0-9]+$/,
                        message: 'Solo se permiten números',
                    },
                    minLength: {
                        value: isNIT ? 9 : 6,
                        message: isNIT
                            ? 'El NIT debe tener mínimo 9 dígitos'
                            : 'El documento debe tener mínimo 6 dígitos',
                    },
                    maxLength: {
                        value: isNIT ? 10 : 12,
                        message: isNIT
                            ? 'El NIT debe tener máximo 10 dígitos'
                            : 'El documento debe tener máximo 12 dígitos',
                    },
                }}
                required
            />

            {/* Razón Social o Nombre Completo */}
            <TypeIdentityPerson isNIT={isNIT} labelRazonSocial="Razón Social Actualizada" />

            {/* Correo */}
            <TextInput
                name="correo"
                label="Correo Electrónico Actualizado"
                className={isNIT ? 'sm:col-span-2' : ''}
                placeholder="Ej: correo@example.com"
                rules={{
                    required: 'El correo es obligatorio',
                    pattern: {
                        value: /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/,
                        message: 'Ingresa un correo válido',
                    },
                }}
                required
            />

            {/* Telefono */}
            <TextInput
                name="telefono"
                label="Teléfono Actualizado"
                placeholder="Ej: +57 3001234567"
                className={isNIT ? 'sm:col-span-2' : ''}
                rules={{
                    required: 'El telefono es obligatorio',
                    pattern: {
                        value: /^[0-9+\s-]{7,15}$/,
                        message: 'Ingresa un teléfono válido',
                    },
                    minLength: {
                        value: 7,
                        message: 'El teléfono debe tener mínimo 7 caracteres',
                    },
                }}
                required
            />
        </section>
    );
};

export default ContributorStep;
