import { TextInput } from '@shared/ui/base';

const TypeIdentityPerson = ({
    isNIT,
    labelRazonSocial = 'Razón Social',
    required = true,
}: {
    isNIT: boolean;
    labelRazonSocial?: string;
    required?: boolean;
}) => {
    if (isNIT) {
        return (
            <>
                <TextInput
                    name="dv"
                    label="Dígito de Verificación"
                    placeholder="7"
                    maxLength={1}
                    required={required}
                    rules={{
                        required: 'El dv es obligatorio',
                        pattern: {
                            value: /^[0-9]$/,
                            message: 'El dígito debe ser un número entre 0 y 9',
                        },
                        minLength: {
                            value: 1,
                            message: 'Debe ser un solo dígito',
                        },
                        maxLength: {
                            value: 1,
                            message: 'Debe ser un solo dígito',
                        },
                    }}
                />

                <TextInput
                    name="razonSocial"
                    label={labelRazonSocial}
                    placeholder="Ej: Desarrollo Integral y Tecnología S.A.S."
                    className="sm:col-span-4"
                    required={required}
                    rules={{
                        required: 'La razón social es obligatoria',
                        minLength: {
                            value: 3,
                            message: 'La razón social debe tener mínimo 3 caracteres',
                        },
                        maxLength: {
                            value: 120,
                            message: 'La razón social debe tener máximo 120 caracteres',
                        },
                    }}
                />
            </>
        );
    }

    return (
        <>
            <TextInput
                name="primerNombre"
                label="Primer Nombre"
                placeholder="Primer Nombre"
                required={required}
                rules={{
                    required: 'El primer nombre es obligatorio',
                    pattern: {
                        value: /^[a-zA-ZáéíóúÁÉÍÓÚñÑ\s]+$/,
                        message: 'Solo letras',
                    },
                    minLength: {
                        value: 2,
                        message: 'Debe tener mínimo 2 letras',
                    },
                }}
            />

            <TextInput
                name="segundoNombre"
                label="Segundo Nombre"
                placeholder="Segundo Nombre"
                rules={{
                    pattern: {
                        value: /^[a-zA-ZáéíóúÁÉÍÓÚñÑ\s]*$/,
                        message: 'Solo letras',
                    },
                }}
            />

            <TextInput
                name="primerApellido"
                label="Primer Apellido"
                placeholder="Primer Apellido"
                required={required}
                rules={{
                    required: 'El primer apellido es obligatorio',
                    pattern: {
                        value: /^[a-zA-ZáéíóúÁÉÍÓÚñÑ\s]+$/,
                        message: 'Solo letras',
                    },
                    minLength: {
                        value: 2,
                        message: 'Debe tener mínimo 2 letras',
                    },
                }}
            />

            <TextInput
                name="segundoApellido"
                label="Segundo Apellido"
                placeholder="Segundo Apellido"
                rules={{
                    pattern: {
                        value: /^[a-zA-ZáéíóúÁÉÍÓÚñÑ\s]*$/,
                        message: 'Solo letras',
                    },
                }}
            />
        </>
    );
};

export default TypeIdentityPerson;
