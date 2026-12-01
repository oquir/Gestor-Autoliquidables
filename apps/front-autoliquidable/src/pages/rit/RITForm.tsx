import { FormErrorHandler, FormLayout, FormLoader, FormRenderer } from './components/forms';
import { useTabContext } from '@features/switch-tramite';

const RITForm = () => {
    const { typeForm } = useTabContext();

    return (
        <FormErrorHandler>
            <FormLoader>
                <FormLayout typeForm={typeForm}>
                    <FormRenderer />
                </FormLayout>
            </FormLoader>
        </FormErrorHandler>
    );
};

export default RITForm;
