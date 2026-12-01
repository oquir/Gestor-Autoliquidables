import React, { useId, useMemo } from 'react';
import { useController, useFormContext, type FieldValues } from 'react-hook-form';
import { RowDownIcon } from '@shared/icons';
import { ErrorMessage } from '@shared/ui/feedback';
import inputClasses from '@shared/lib/inputClasses';
import { Label } from '@shared/ui/base';
import type { DatalistProps } from './types';

const DatalistField = <TFieldValues extends FieldValues>({
    name,
    label,
    required,
    helperText,
    className,
    options,
    listId,
    strict = false,
    children,
    rules,
    defaultValue,
    id,
    ...rest
}: DatalistProps<TFieldValues>) => {
    const { control } = useFormContext<TFieldValues>();

    const reactId = useId();
    const inputId = id ?? String(name);
    const dataListId = listId ?? `${String(name)}-${reactId}`;

    // Extrae valores de children <option>
    const childValues = React.Children.toArray(children).flatMap<string>((node) => {
        if (React.isValidElement(node) && node.type === 'option') {
            const props = node.props as React.OptionHTMLAttributes<HTMLOptionElement>;
            const v = props.value;
            if (typeof v === 'string') return [v];
            if (v != null) return [String(v)];
        }
        return [];
    });

    const values: ReadonlyArray<string> = useMemo(() => {
        if (options && options.length > 0) return options.map((o) => o.value);
        return childValues;
    }, [options, childValues]);

    // Construir regla de pattern para modo strict
    const patternRule = useMemo(() => {
        if (!strict || values.length === 0) return undefined;
        const pattern = new RegExp(
            `^(${values.map((s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|')})$`
        );
        return { value: pattern, message: 'Seleccione un valor de la lista' };
    }, [strict, values]);

    // Combinar reglas
    const validationRules = useMemo(
        () => ({
            ...rules,
            ...(patternRule && { pattern: patternRule }),
        }),
        [rules, patternRule]
    );

    // useController proporciona mejor integración que register
    const {
        field,
        fieldState: { error, invalid },
    } = useController({
        name,
        control,
        rules: validationRules,
        defaultValue,
    });

    const errorMessage = rest.disabled ? '' : error?.message;
    const hasError = rest.disabled ? false : invalid && Boolean(errorMessage);

    return (
        <div className={['space-y-1.5', className].filter(Boolean).join(' ')}>
            <Label htmlFor={inputId} required={!!required}>
                {label}
            </Label>

            <div className="relative">
                <input
                    id={inputId}
                    list={dataListId}
                    autoComplete="off"
                    {...rest}
                    {...field}
                    aria-invalid={hasError}
                    aria-describedby={
                        hasError ? `${name}-error` : helperText ? `${name}-helper` : undefined
                    }
                    className={[inputClasses(hasError), 'pr-10'].filter(Boolean).join(' ')}
                />

                <RowDownIcon className="pointer-events-none absolute top-1/2 right-3 h-3 w-3 -translate-y-1/2 text-slate-400" />

                <datalist id={dataListId}>
                    {options
                        ? options.map((opt) => (
                              <option
                                  key={opt.value}
                                  value={opt.value}
                                  label={opt.label ?? opt.value}
                              />
                          ))
                        : children}
                </datalist>
            </div>

            <ErrorMessage
                name={name}
                hasError={hasError}
                helperText={helperText}
                errorMessage={errorMessage}
            />
        </div>
    );
};

export default DatalistField;
