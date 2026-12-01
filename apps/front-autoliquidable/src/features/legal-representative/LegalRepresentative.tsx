import { useMemo } from 'react';
import { useThemeContext } from '@shared/providers/theme';
import { FileInput, Select, TextInput } from '@shared/ui/base';
import type { LegalRepresentativeFormProps } from './LegalRepresentative.types';

const LegalRepresentative = ({
    panelId,
    tabId,
    documents,
    loading,
    isModificate,
}: LegalRepresentativeFormProps) => {
    const { colors } = useThemeContext();
    const filteredDocuments = useMemo(
        () => documents.filter((doc) => doc.idTipoDocumento !== 2),
        [documents]
    );

    return (
        <div
            id={panelId}
            role="tabpanel"
            aria-labelledby={tabId}
            className="grid items-end gap-x-4 gap-y-2 sm:grid-cols-2"
        >
            <Select
                name="tipoDocumentoRl"
                label="Tipo de Documento"
                disabled={loading}
                rules={{
                    required: 'Selecciona un tipo de documento',
                }}
                required
            >
                <option value="">Selecciona un tipo de documento</option>
                {filteredDocuments.map((doc) => (
                    <option key={doc.idTipoDocumento} value={doc.idTipoDocumento}>
                        {doc.tipoDocumento}
                    </option>
                ))}
            </Select>

            <TextInput
                name="numeroDocumentoRl"
                placeholder="Ej: 1009876543"
                label="Número de Identificación"
                rules={{
                    required: 'Ingresa un número de identificación',
                    pattern: {
                        value: /^[0-9]+$/,
                        message: 'Solo se permiten números',
                    },
                    minLength: {
                        value: 6,
                        message: 'Debe tener mínimo 6 dígitos',
                    },
                    maxLength: {
                        value: 12,
                        message: 'Debe tener máximo 12 dígitos',
                    },
                }}
                required
            />
            <TextInput
                name="primerNombreRl"
                placeholder="Primer Nombre"
                label="Primer Nombre"
                rules={{
                    required: 'Ingresa un primer nombre',
                    pattern: {
                        value: /^[a-zA-ZáéíóúÁÉÍÓÚñÑ\s]+$/,
                        message: 'Solo se permiten letras',
                    },
                    minLength: {
                        value: 2,
                        message: 'Debe tener mínimo 2 caracteres',
                    },
                }}
                required
            />
            <TextInput
                name="segundoNombreRl"
                placeholder="Segundo Nombre"
                label="Segundo Nombre"
                rules={{
                    pattern: {
                        value: /^[a-zA-ZáéíóúÁÉÍÓÚñÑ\s]*$/,
                        message: 'Solo se permiten letras',
                    },
                }}
            />
            <TextInput
                name="primerApellidoRl"
                placeholder="Primer Apellido"
                label="Primer Apellido"
                rules={{
                    required: 'Ingresa un primer apellido',
                    pattern: {
                        value: /^[a-zA-ZáéíóúÁÉÍÓÚñÑ\s]+$/,
                        message: 'Solo se permiten letras',
                    },
                    minLength: {
                        value: 2,
                        message: 'Debe tener mínimo 2 caracteres',
                    },
                }}
                required
            />
            <TextInput
                name="segundoApellidoRl"
                placeholder="Segundo Apellido"
                label="Segundo Apellido"
                rules={{
                    pattern: {
                        value: /^[a-zA-ZáéíóúÁÉÍÓÚñÑ\s]*$/,
                        message: 'Solo se permiten letras',
                    },
                }}
            />
            <TextInput
                name="correoRl"
                label={isModificate ? 'Correo Electrónico Actualizado' : 'Correo Electrónico'}
                placeholder="Ej: Representante@example.com"
                rules={{
                    required: 'Ingresa un correo electrónico',
                    pattern: {
                        value: /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/,
                        message: 'Ingresa un correo válido',
                    },
                }}
                required
            />
            <TextInput
                name="telefonoRl"
                label={isModificate ? 'Teléfono Actualizado' : 'Teléfono'}
                placeholder="Ej:+57 300987654"
                rules={{
                    required: 'Ingresa un teléfono',
                    pattern: {
                        value: /^[0-9+\s-]{7,15}$/,
                        message: 'Número telefónico inválido',
                    },
                    minLength: {
                        value: 7,
                        message: 'Debe tener mínimo 7 caracteres',
                    },
                }}
                required
            />

            <FileInput
                name="fileDocIdentidadRl"
                label="Adjuntar Documento de Identidad"
                className="sm:col-span-2"
                colors={colors}
                rules={{
                    validate: {
                        requiredFile: (fl) =>
                            (fl ? fl.length > 0 : false) ||
                            'El Documento de Identidad es obligatorio',
                    },
                }}
                required
            />
        </div>
    );
};

export default LegalRepresentative;
