import { useRef, type DragEvent } from 'react';
import { useController, useFormContext } from 'react-hook-form';
import type { FieldValues, Path, RegisterOptions } from 'react-hook-form';
import { createFileList, matchesAccept, parseAcceptList } from './FileInput.utils';
import { useContainerClasses } from '@shared/lib';
import useDragAndDrop from './useDragAndDrop';
import EmptyPlaceholder from './EmptyPlaceholder/EmptyPlaceholder';
import FileList from './FileList/FileList';
import HiddenFileInput from './HiddenFileInput/HiddenFileInput';
import getFieldErrorMessage from '@shared/lib/getFieldErrorMessage';
import Label from '../Label/Label';
import { ErrorMessage } from '../../feedback';
import type { FileFieldProps } from './types';

const FileInput = <TFieldValues extends FieldValues>({
    name,
    label,
    required,
    className,
    helperText,
    accept,
    multiple = false,
    maxFiles = 1,
    maxSizeMb = 5,
    rules,
    colors,
    ...rest
}: FileFieldProps<TFieldValues>) => {
    const {
        formState: { errors },
    } = useFormContext<TFieldValues>();

    const finalRules: RegisterOptions<TFieldValues, Path<TFieldValues>> = {
        validate: {
            // regla required MANUAL → SIEMPRE SE CUMPLE
            ...(required
                ? {
                      requiredFile: (fl: FileList) =>
                          (fl && fl.length > 0) || 'Debes adjuntar un archivo',
                  }
                : {}),

            // reglas externas
            ...(rules?.validate ?? {}),

            // reglas internas
            accept: (fl: FileList) =>
                Array.from(fl ?? []).every((f) => matchesAccept(f, parseAcceptList(accept))) ||
                'Formato no permitido',

            maxSize: (fl: FileList) =>
                Array.from(fl ?? []).every((f) => f.size <= maxSizeMb * 1024 * 1024) ||
                `Cada archivo debe pesar máx. ${maxSizeMb} MB`,

            maxFiles: (fl: FileList) =>
                !multiple || (fl?.length ?? 0) <= maxFiles || `Máx. ${maxFiles} archivos`,
        },

        // permitir override de otras reglas (pero no required interno)
        ...rules,
    };

    const {
        field: { value, onChange, onBlur },
        fieldState: { error },
    } = useController({
        name,
        rules: finalRules,
    });

    const isDisabled = Boolean(rest.disabled);
    const inputRef = useRef<HTMLInputElement | null>(null);

    const errMsg = error?.message || getFieldErrorMessage(errors, name);
    const hasErr = Boolean(errMsg);

    const files = value as FileList | undefined;
    const hasFiles = multiple ? (files?.length ?? 0) > 0 : (files?.length ?? 0) === 1;

    const { isOver, handleDragOver, handleDragLeave, setIsOver } = useDragAndDrop(isDisabled);
    const containerClasses = useContainerClasses(hasErr, isOver, isDisabled);

    // Manejadores de eventos
    const removeFileAt = (idx: number) => {
        if (isDisabled) return;
        const curr = Array.from(files ?? []);
        curr.splice(idx, 1);
        const newFileList = createFileList(curr);
        onChange(newFileList);
        if (curr.length === 0 && inputRef.current) inputRef.current.value = '';
    };

    const onDrop = (e: DragEvent<HTMLDivElement>) => {
        if (isDisabled) return;
        e.preventDefault();
        setIsOver(false);
        const dropped = e.dataTransfer?.files;
        if (!dropped || dropped.length === 0) return;

        const newFiles = Array.from(dropped);
        const finalFiles = multiple ? newFiles : [newFiles[0]];
        onChange(createFileList(finalFiles));
    };

    const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (isDisabled) return;
        const selectedFiles = e.target.files;
        if (selectedFiles && selectedFiles.length > 0) onChange(selectedFiles);
    };

    const openPicker = () => {
        if (isDisabled) return;
        inputRef.current?.click();
    };

    return (
        <div className={['space-y-1.5', className].filter(Boolean).join(' ')}>
            <Label htmlFor={name} required={!!required}>
                {label}
            </Label>

            <div
                onDragOver={handleDragOver}
                onDragLeave={handleDragLeave}
                onDrop={onDrop}
                onClick={openPicker}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && openPicker()}
                className={containerClasses}
                aria-describedby={`${name}-help ${name}-error`}
                style={{ '--brand': colors.base } as React.CSSProperties}
            >
                <HiddenFileInput
                    name={name}
                    accept={accept}
                    multiple={multiple}
                    hasError={hasErr}
                    isDisabled={isDisabled}
                    inputRef={inputRef}
                    onChange={handleInputChange}
                    onBlur={onBlur}
                    {...rest}
                />

                {!hasFiles ? (
                    <EmptyPlaceholder
                        color={colors.base}
                        helperText={helperText}
                        hasError={hasErr}
                        name={name}
                    />
                ) : (
                    <FileList files={files!} isDisabled={isDisabled} onRemoveFile={removeFileAt} />
                )}
            </div>

            <ErrorMessage name={name} hasError={hasErr} errorMessage={errMsg} />
        </div>
    );
};

export default FileInput;
