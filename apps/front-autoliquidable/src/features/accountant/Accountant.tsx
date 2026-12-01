import { FileInput, Select, TextInput } from '@shared/ui/base';
import { useThemeContext } from '@shared/providers/theme';
import type { AccountantFormProps } from './Accountant.types';

const Accountant = ({
    panelId,
    tabId,
    documents,
    loading,
    isOptional,
    hasAccountant,
    isDisabled,
    isModificate,
}: AccountantFormProps) => {
    const { colors } = useThemeContext();

    return (
        <>
            {isOptional ? (
                <div className="flex w-full justify-center">
                    <Select
                        name="cuentaConContadorRevisor"
                        className="flex flex-col"
                        label="¿Cuenta con Contador o Revisor?"
                        rules={{
                            required: 'Selecciona una opción',
                        }}
                        required
                    >
                        <option value="SI">SI</option>
                        <option value="NO">NO</option>
                    </Select>
                </div>
            ) : (
                <input type="hidden" name="cuentaConContadorRevisor" value="SI" />
            )}

            <div
                id={panelId}
                role="tabpanel"
                aria-labelledby={tabId}
                className="grid items-end gap-x-4 gap-y-2 sm:grid-cols-2"
            >
                <Select
                    name="tipoDocumentoAcc"
                    label="Tipo de Documento"
                    required={hasAccountant}
                    disabled={isDisabled || loading}
                    rules={
                        hasAccountant
                            ? {
                                  required: 'Selecciona un tipo de documento',
                              }
                            : {}
                    }
                >
                    <option value="">Selecciona un tipo de documento</option>
                    {documents
                        .filter((doc) => doc.idTipoDocumento !== 2)
                        .map((doc) => (
                            <option key={doc.idTipoDocumento} value={doc.idTipoDocumento}>
                                {doc.tipoDocumento}
                            </option>
                        ))}
                </Select>

                <TextInput
                    name="numeroDocumentoAcc"
                    label="Número de Identificación"
                    placeholder="Ej: 2000345678"
                    required={hasAccountant}
                    disabled={isDisabled}
                    rules={
                        hasAccountant
                            ? {
                                  required: 'Ingresa un número de identificación',
                                  pattern: {
                                      value: /^[0-9]+$/,
                                      message: 'Solo números',
                                  },
                                  minLength: {
                                      value: 6,
                                      message: 'Debe tener mínimo 6 dígitos',
                                  },
                                  maxLength: {
                                      value: 12,
                                      message: 'Debe tener máximo 12 dígitos',
                                  },
                              }
                            : {}
                    }
                />
                <TextInput
                    name="primerNombreAcc"
                    label="Primer Nombre"
                    placeholder="Primer Nombre"
                    required={hasAccountant}
                    disabled={isDisabled}
                    rules={
                        hasAccountant
                            ? {
                                  required: 'Ingresa un primer nombre',
                                  pattern: {
                                      value: /^[a-zA-ZáéíóúÁÉÍÓÚñÑ\s]+$/,
                                      message: 'Solo letras',
                                  },
                                  minLength: {
                                      value: 2,
                                      message: 'Debe tener mínimo 2 caracteres',
                                  },
                              }
                            : {}
                    }
                />
                <TextInput
                    name="segundoNombreAcc"
                    label="Segundo Nombre"
                    placeholder="Segundo Nombre"
                    disabled={isDisabled}
                    rules={{
                        pattern: {
                            value: /^[a-zA-ZáéíóúÁÉÍÓÚñÑ\s]*$/,
                            message: 'Solo letras',
                        },
                    }}
                />
                <TextInput
                    name="primerApellidoAcc"
                    label="Primer Apellido"
                    placeholder="Primer Apellido"
                    required={hasAccountant}
                    disabled={isDisabled}
                    rules={
                        hasAccountant
                            ? {
                                  required: 'Ingresa un primer apellido',
                                  pattern: {
                                      value: /^[a-zA-ZáéíóúÁÉÍÓÚñÑ\s]+$/,
                                      message: 'Solo letras',
                                  },
                                  minLength: {
                                      value: 2,
                                      message: 'Debe tener mínimo 2 caracteres',
                                  },
                              }
                            : {}
                    }
                />
                <TextInput
                    name="segundoApellidoAcc"
                    label="Segundo Apellido"
                    placeholder="Segundo Apellido"
                    disabled={isDisabled}
                    rules={{
                        pattern: {
                            value: /^[a-zA-ZáéíóúÁÉÍÓÚñÑ\s]*$/,
                            message: 'Solo letras',
                        },
                    }}
                />
                <TextInput
                    name="correoAcc"
                    label={isModificate ? 'Correo Electrónico Actualizado' : 'Correo Electrónico'}
                    placeholder="Ej: Contador@example.com"
                    required={hasAccountant}
                    disabled={isDisabled}
                    rules={
                        hasAccountant
                            ? {
                                  required: 'Ingresa un correo electrónico',
                                  pattern: {
                                      value: /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/,
                                      message: 'Correo inválido',
                                  },
                              }
                            : {}
                    }
                />
                <TextInput
                    name="telefonoAcc"
                    label={isModificate ? 'Teléfono Actualizado' : 'Teléfono'}
                    placeholder="Ej: +57 3001234567"
                    required={hasAccountant}
                    disabled={isDisabled}
                    rules={
                        hasAccountant
                            ? {
                                  required: 'Ingresa un teléfono',
                                  pattern: {
                                      value: /^[0-9+\s-]{7,15}$/,
                                      message: 'Número telefónico inválido',
                                  },
                                  minLength: {
                                      value: 7,
                                      message: 'Debe tener mínimo 7 caracteres',
                                  },
                              }
                            : {}
                    }
                />

                <FileInput
                    name="fileDocIdentidadAcc"
                    label="Adjuntar Documento de Identidad"
                    required={hasAccountant}
                    disabled={isDisabled}
                    colors={colors}
                    rules={
                        hasAccountant
                            ? {
                                  validate: {
                                      requiredFile: (fl) =>
                                          (fl ? fl.length > 0 : false) ||
                                          'El Documento de Identidad es obligatorio',
                                  },
                              }
                            : {}
                    }
                />
                <FileInput
                    name="fileTarjetaProfAcc"
                    label="Adjuntar Tarjeta Profesional"
                    required={hasAccountant}
                    disabled={isDisabled}
                    colors={colors}
                    rules={
                        hasAccountant
                            ? {
                                  validate: {
                                      requiredFile: (fl) =>
                                          (fl ? fl.length > 0 : false) ||
                                          'La Tarjeta Profesional es obligatorio',
                                  },
                              }
                            : {}
                    }
                />
                <FileInput
                    name="fileCertAntecedentesAcc"
                    label="Certificado de antecedentes expedido por la Junta Central de Contadores"
                    required={hasAccountant}
                    disabled={isDisabled}
                    colors={colors}
                    rules={
                        hasAccountant
                            ? {
                                  validate: {
                                      requiredFile: (fl) =>
                                          (fl ? fl.length > 0 : false) ||
                                          'El Certificado de Antecedentes es obligatorio',
                                  },
                              }
                            : {}
                    }
                />
                <FileInput
                    name="fileCartaAcepAcc"
                    label="Adjuntar Carta de Aceptación"
                    required={hasAccountant}
                    disabled={isDisabled}
                    colors={colors}
                    rules={
                        hasAccountant
                            ? {
                                  validate: {
                                      requiredFile: (fl) =>
                                          (fl ? fl.length > 0 : false) ||
                                          'La Carta de Aceptación es obligatoria',
                                  },
                              }
                            : {}
                    }
                />
            </div>
        </>
    );
};

export default Accountant;
