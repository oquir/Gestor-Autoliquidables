import { useFormContext, useWatch } from 'react-hook-form';
import { useDataListMunContext } from '@entities/catalog';
import { useThemeContext } from '@shared/providers/theme';
import { Select, TextInput } from '@shared/ui/base';
import { OptimizedSelect } from '@entities/activity';

const EconomicActivityStep = () => {
    const { activities } = useDataListMunContext();
    const { colors } = useThemeContext();
    const { control } = useFormContext();
    const tiene = useWatch({ control, name: 'tieneEstablecimiento' });
    const isSI = tiene === 'SI';

    return (
        <section className="grid items-end gap-x-4 gap-y-2 sm:grid-cols-2">
            {/* Actividad Ppal — dejamos validación por defecto del optimized select */}
            <OptimizedSelect
                name="actividadPrincipal"
                label="Actividad Principal"
                helperText="Busca y selecciona una actividad de la lista"
                placeholder="Buscar actividad por nombre o código..."
                options={activities}
                className="sm:col-span-2"
                brandColors={{
                    base: colors.base,
                    dark: colors.dark,
                    light: colors.light,
                }}
                rules={{
                    required: 'Debe seleccionar una actividad',
                }}
                isSearchable
                required
            />

            {/* Tiene establecimiento */}
            <Select
                name="tieneEstablecimiento"
                label="¿Tienes establecimiento de comercio?"
                rules={{
                    required: 'Selecciona una opcion',
                }}
                required
            >
                <option value="">Selecciona una opción</option>
                <option value="NO">No</option>
                <option value="SI">Si</option>
            </Select>

            {/* Fecha inicio actividades */}
            <TextInput
                name="fechaInicioActividades"
                type="date"
                label="Fecha inicio Actividades"
                placeholder="Ej: 01/01/2000"
                rules={{
                    required: 'Ingresa una fecha de inicio',
                }}
                required
            />

            {/* Nombre establecimiento */}
            <TextInput
                name="nombreEstablecimiento"
                label="Nombre del Establecimiento"
                placeholder="Ej: Supermercado El Desarrollo"
                required={isSI}
                disabled={!isSI}
                aria-disabled={!isSI}
                rules={
                    isSI
                        ? {
                              required: 'Ingresa un nombre de establecimiento',
                              pattern: {
                                  value: /^[a-zA-Z0-9áéíóúÁÉÍÓÚñÑ\s.,-]+$/,
                                  message: 'Solo se permiten letras, números y espacios',
                              },
                              minLength: {
                                  value: 3,
                                  message: 'Debe tener mínimo 3 caracteres',
                              },
                              maxLength: {
                                  value: 120,
                                  message: 'Debe tener máximo 120 caracteres',
                              },
                          }
                        : {}
                }
            />

            {/* Matrícula mercantil */}
            <TextInput
                name="matriculaMercantil"
                label="Matrícula Mercantil"
                placeholder="Ej: 0012456789-01"
                required={isSI}
                disabled={!isSI}
                rules={
                    isSI
                        ? {
                              required: 'Ingresa una matrícula mercantil',
                              pattern: {
                                  value: /^[0-9A-Za-z-]+$/,
                                  message: 'Formato inválido, usa solo números y guiones',
                              },
                              minLength: {
                                  value: 5,
                                  message: 'Debe tener mínimo 5 caracteres',
                              },
                              maxLength: {
                                  value: 20,
                                  message: 'Máximo 20 caracteres',
                              },
                          }
                        : {}
                }
            />

            {/* Dirección establecimiento */}
            <TextInput
                name="direccionEstablecimiento"
                label="Dirección del Establecimiento"
                placeholder="Ej: Avenida 65 # 78-15, Barrio Ro..."
                required={isSI}
                disabled={!isSI}
                className="sm:col-span-2"
                rules={
                    isSI
                        ? {
                              required: 'Ingresa la dirección del establecimiento',
                              pattern: {
                                  value: /^[a-zA-Z0-9#\s-.,áéíóúÁÉÍÓÚñÑ]+$/,
                                  message: 'Formato de dirección inválido',
                              },
                              minLength: {
                                  value: 5,
                                  message: 'Debe tener mínimo 5 caracteres',
                              },
                              maxLength: {
                                  value: 150,
                                  message: 'Máximo 150 caracteres',
                              },
                          }
                        : {}
                }
            />
        </section>
    );
};

export default EconomicActivityStep;
