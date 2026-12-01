import { useMemo } from 'react';
import { useTabContext } from '@features/switch-tramite';
import { FORM_IDENTITIES, FORM_MAP } from '../../../constants';

const FormRenderer = () => {
    const { typeForm } = useTabContext();

    const FormComponent = useMemo(() => {
        return FORM_MAP[typeForm as keyof typeof FORM_MAP]() || null;
    }, [typeForm]);

    const identity = FORM_IDENTITIES[typeForm as keyof typeof FORM_IDENTITIES] || '';

    if (!FormComponent) {
        return null;
    }

    return <FormComponent key={typeForm} Identity={identity} />;
};

export default FormRenderer;
