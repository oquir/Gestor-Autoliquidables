import { FileInput, Select, TextInput } from '@shared/ui/base';
import { useDepartamentoMun } from '@entities/catalog';
import { useThemeContext } from '@shared/providers/theme';

const DirectionStep = () => {
    const { departments, cityOptions, loading, isMunicipioDisabled } = useDepartamentoMun();
    const { colors } = useThemeContext();

    return (
        <section className="grid items-end gap-x-4 gap-y-2 sm:grid-cols-2">
            <Select
                name="departamento"
                label="Departamento"
                disabled={loading}
                rules={{
                    required: 'Selecciona un departamento',
                }}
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
                label="Direccion de notificante Actualizada"
                className="sm:col-span-2"
                placeholder="Ej: Calle 45 # 27-15, Barrio El Pr..."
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
                name="fileCamara"
                label="Camara de comercio o documento equivalente Actualizado"
                colors={colors}
                rules={{
                    validate: {
                        requiredFile: (fl) =>
                            (fl ? fl.length > 0 : false) || 'La Cámara de Comercio es obligatoria',
                    },
                }}
                required
            />
            <FileInput
                name="fileRut"
                label="RUT Actualizado"
                colors={colors}
                rules={{
                    validate: {
                        requiredFile: (fl) =>
                            (fl ? fl.length > 0 : false) || 'El RUT es obligatorio',
                    },
                }}
                required
            />
        </section>
    );
};

export default DirectionStep;
