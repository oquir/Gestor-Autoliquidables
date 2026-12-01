import type {
    ControlProps,
    StylesConfig,
    CSSObjectWithLabel,
    GroupBase,
    OptionProps,
} from 'react-select';
import type { FilterOptionOption } from 'react-select';
import type { SelectOption } from './types';

const customStyles = (
    hasError: boolean,
    brandColors: { base: string; dark: string; light: string }
): StylesConfig<SelectOption, false, GroupBase<SelectOption>> => ({
    control: (
        provided: CSSObjectWithLabel,
        state: ControlProps<SelectOption, false, GroupBase<SelectOption>>
    ): CSSObjectWithLabel => ({
        ...provided,
        background: 'rgb(239 239 239)',
        minHeight: '42px',
        borderColor: hasError ? '#ef4444' : state.isFocused ? brandColors.base : '#efefef',
        boxShadow: state.isFocused
            ? hasError
                ? '0 0 0 1px #ef4444'
                : `0 0 0 1px ${brandColors.base}`
            : 'none',
        '&:hover': {
            borderColor: hasError ? '#ef4444' : '#efefef',
        },
    }),
    menu: (provided: CSSObjectWithLabel): CSSObjectWithLabel => ({
        ...provided,
        zIndex: 9999,
        backgroundColor: '#f3f4f6',
    }),
    menuList: (provided: CSSObjectWithLabel): CSSObjectWithLabel => ({
        ...provided,
        padding: 0,
        margin: 0,
    }),
    option: (
        provided: CSSObjectWithLabel,
        state: OptionProps<SelectOption, false, GroupBase<SelectOption>>
    ): CSSObjectWithLabel => ({
        ...provided,
        padding: '8px 12px',
        backgroundColor: state.isSelected
            ? brandColors.base
            : state.isFocused
              ? '#f1f5f9'
              : '#f3f4f6',
        color: state.isSelected ? 'white' : '#1e293b',
        '&:hover': {
            backgroundColor: state.isSelected ? brandColors.base : brandColors.light,
        },
    }),
    placeholder: (provided: CSSObjectWithLabel): CSSObjectWithLabel => ({
        ...provided,
        color: '#9ca3af',
    }),
    singleValue: (provided: CSSObjectWithLabel): CSSObjectWithLabel => ({
        ...provided,
        color: '#0f172a',
    }),
});

// Función para filtrar opciones de forma optimizada
export const customFilterOption = (
    option: FilterOptionOption<SelectOption>,
    inputValue: string
): boolean => {
    if (!inputValue) return true;

    const search = inputValue.toLowerCase();
    const label = option.label?.toString().toLowerCase() ?? '';
    const codigo = option.data?.codigo?.toString().toLowerCase() ?? '';

    return label.includes(search) || codigo.includes(search);
};

export default customStyles;
