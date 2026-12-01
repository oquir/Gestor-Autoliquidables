import type { TypesForm } from './TypesForm';

export interface TapContextProps {
    onChangeForm: (value: TypesForm) => void;
    typeForm: TypesForm;
}
