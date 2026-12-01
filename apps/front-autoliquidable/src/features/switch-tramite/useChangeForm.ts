import { useState } from 'react';
import type { TypesForm } from './TypesForm';

const useChangeForm = () => {
    const [typeForm, setTypeForm] = useState<TypesForm>('inscripcion');

    const onChangeForm = (typeForm: TypesForm) => {
        setTypeForm(typeForm);
    };

    return {
        onChangeForm,
        typeForm,
    };
};

export default useChangeForm;
