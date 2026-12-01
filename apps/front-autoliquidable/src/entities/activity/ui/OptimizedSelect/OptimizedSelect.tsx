import { useMemo } from 'react';
import Select, { type GroupBase } from 'react-select';
import { useController, useFormContext } from 'react-hook-form';
import type { FieldValues } from 'react-hook-form';
import { ErrorMessage } from '@shared/ui/feedback';
import Label from '@shared/ui/base/Label/Label';
import customStyles, { customFilterOption } from './optimizedSelect.styles';
import VirtualizedMenuList from './VirtualizedMenuList/VirtualizedMenuList';
import CustomOption from './CustomOption/CustomOption';
import type { OptimizedSelectFieldProps, SelectOption } from './types';

const OptimizedSelect = <TFieldValues extends FieldValues>({
    name,
    label,
    required = false,
    helperText,
    className,
    options,
    placeholder = 'Selecciona una actividad...',
    isDisabled = false,
    isClearable = false,
    isSearchable = true,
    rules,
    defaultValue,
    brandColors = {
        base: '#838383',
        dark: '#696969',
        light: '#a2a2a2',
    },
}: OptimizedSelectFieldProps<TFieldValues>) => {
    const { control } = useFormContext<TFieldValues>();

    const MAX_MENU_HEIGHT = 200;

    // Memorizar las opciones transformadas para evitar re-renders innecesarios
    const selectOptions = useMemo<SelectOption[]>(
        () =>
            options.map((actividad) => ({
                value: actividad.idActividad,
                label: actividad.descripcion,
                codigo: actividad.codigoCIIU,
            })),
        [options]
    );

    // useController proporciona mejor integración que Controller + register
    const {
        field: { onChange, value, onBlur, ref },
        fieldState: { error, invalid },
    } = useController({
        name,
        control,
        rules: rules,
        defaultValue,
    });

    const errorMessage = isDisabled ? '' : error?.message;
    const hasError = isDisabled ? false : invalid && Boolean(errorMessage);

    // Normalizar el valor para react-select
    const normalizedValue =
        value == null || value === '' || value === undefined ? null : Number(value);
    const selectedOption = normalizedValue
        ? selectOptions.find((option) => option.value === normalizedValue) || null
        : null;

    return (
        <div className={['space-y-1.5', className].filter(Boolean).join(' ')}>
            <Label htmlFor={name} required={required}>
                {label}
            </Label>

            <Select<SelectOption, false, GroupBase<SelectOption>>
                ref={ref}
                value={selectedOption}
                onChange={(selectedOption) => onChange(selectedOption?.value || null)}
                onBlur={onBlur}
                options={selectOptions}
                placeholder={placeholder}
                styles={customStyles(hasError, brandColors)}
                isDisabled={isDisabled}
                isClearable={isClearable}
                isSearchable={isSearchable}
                maxMenuHeight={MAX_MENU_HEIGHT}
                menuPlacement="auto"
                menuPortalTarget={document.body}
                filterOption={customFilterOption}
                noOptionsMessage={({ inputValue }) =>
                    inputValue
                        ? `No se encontraron actividades que coincidan con "${inputValue}"`
                        : 'No hay opciones disponibles'
                }
                components={{
                    MenuList: VirtualizedMenuList,
                    Option: CustomOption,
                }}
                loadingMessage={() => 'Cargando...'}
                aria-invalid={hasError}
                aria-describedby={
                    hasError ? `${name}-error` : helperText ? `${name}-helper` : undefined
                }
                inputId={name}
            />

            <ErrorMessage
                name={name}
                hasError={hasError}
                helperText={helperText}
                errorMessage={errorMessage}
            />
        </div>
    );
};

export default OptimizedSelect;
