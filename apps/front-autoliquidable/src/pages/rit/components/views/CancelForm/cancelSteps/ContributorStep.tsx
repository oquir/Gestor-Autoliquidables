import { useWatch } from 'react-hook-form';
import { useDataListMunContext, useDepartamentoMun } from '@entities/catalog';
import { useThemeContext } from '@shared/providers/theme';
import { TypeIdentityPerson } from '../../..';
import { FileInput, Select, TextInput } from '@shared/ui/base';

const ContributorStep = () => {
    const { documents } = useDataListMunContext();
    const { departments, cityOptions, loading, isMunicipioDisabled } = useDepartamentoMun();
    const { colors } = useThemeContext();

    const tipoDocumento = useWatch({ name: 'tipoDocumento' });
    const isNIT = tipoDocumento === '2';

    const gridClasses = `grid gap-y-2 gap-x-4 items-end ${isNIT ? 'sm:grid-cols-4' : 'sm:grid-cols-2'}`;
    const span2 = isNIT ? 'sm:col-span-2' : undefined;
    const span4 = isNIT ? 'sm:col-span-4' : 'sm:col-span-2';

    return (
        <section className={gridClasses}>
            <Select
                name="tipoDocumento"
                label="Tipo de Documento"
                rules={{
                    required: 'Selecciona un tipo de documento',
                }}
                required
            >
                <option value="">Selecciona un tipo de documento</option>
                {documents.map((doc) => (
                    <option key={doc.idTipoDocumento} value={doc.idTipoDocumento}>
                        {doc.tipoDocumento}
                    </option>
                ))}
            </Select>

            <TextInput
                name="numeroDocumento"
                label={isNIT ? 'NIT' : 'Número de Identificación'}
                className={span2}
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

            <TypeIdentityPerson isNIT={isNIT} labelRazonSocial="Razón Social" />

            <TextInput
                name="correo"
                label="Correo Electrónico"
                className={span2}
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

            <TextInput
                name="telefono"
                label="Teléfono"
                placeholder="Ej: +57 3001234567"
                className={span2}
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

            <Select
                name="departamento"
                label="Departamento"
                rules={{
                    required: 'Selecciona un departamento',
                }}
                disabled={loading}
                className={span2}
                required
            >
                <option value="">Seleccione una opción</option>
                {departments.map((dept) => (
                    <option key={dept.idDepartamento} value={dept.idDepartamento}>
                        {dept.departamento}
                    </option>
                ))}
            </Select>

            <Select
                name="municipio"
                label="Municipio"
                rules={{
                    required: 'Selecciona un municipio',
                }}
                className={span2}
                disabled={isMunicipioDisabled}
                required
            >
                <option value="">Seleccione una opción</option>
                {cityOptions.map((city) => (
                    <option key={city.idCiudad} value={city.idCiudad}>
                        {city.ciudad}
                    </option>
                ))}
            </Select>

            <TextInput
                name="direccion"
                label="Dirección del notificante"
                placeholder="Ej: Calle 45 # 27-15, Barrio El Pr..."
                className={span4}
                rules={{
                    required: 'Ingresa una dirección',
                    minLength: {
                        value: 5,
                        message: 'La dirección debe tener al menos 5 caracteres',
                    },
                    maxLength: {
                        value: 150,
                        message: 'La dirección no puede superar 150 caracteres',
                    },
                }}
                required
            />

            <FileInput
                name="fileSolicitud"
                label="Solicitud de Cancelación"
                className={span2}
                colors={colors}
                rules={{
                    validate: {
                        requiredFile: (fl) =>
                            (fl ? fl.length > 0 : false) ||
                            'El Solicitud de Cancelación es obligatorio',
                    },
                }}
                required
            />

            <FileInput
                name="fileCamaraComer"
                label="Cámara de Comercio o Acta de Disolución"
                className={span2}
                colors={colors}
                rules={{
                    validate: {
                        requiredFile: (fl) =>
                            (fl ? fl.length > 0 : false) ||
                            'El Cámara de Comercio o Acta de Disolución es obligatorio',
                    },
                }}
                required
            />

            <FileInput
                name="fileRut"
                label="RUT"
                className={span2}
                colors={colors}
                rules={{
                    validate: {
                        requiredFile: (fl) =>
                            (fl ? fl.length > 0 : false) || 'El RUT es obligatorio',
                    },
                }}
                required
            />

            <FileInput
                name="fileDeclaracionesAnios"
                label="Declaraciones ICA (últimos 5 años)"
                className={span2}
                colors={colors}
                rules={{
                    validate: {
                        requiredFile: (fl) =>
                            (fl ? fl.length > 0 : false) ||
                            'El Declaraciones ICA (últimos 5 años) es obligatorio',
                    },
                }}
                required
            />
        </section>
    );
};

export default ContributorStep;
