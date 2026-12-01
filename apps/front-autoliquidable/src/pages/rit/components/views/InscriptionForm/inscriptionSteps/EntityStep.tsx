import { useEntityContext } from '@entities/municipality';
import { legalNotes } from '../../../../mocks';
import { LocationMunIcon, LocationDepIcon } from '@shared/icons';
import { TextInput } from '@shared/ui/base';
import { LegalNote, Requirements } from '../../../forms';

const EntityStep = () => {
    const { data } = useEntityContext();

    return (
        <section className="flex flex-col gap-6">
            <div className="grid items-end gap-x-4 gap-y-2 sm:grid-cols-2">
                <TextInput
                    name="infoDepartamento"
                    label="Departamento"
                    defaultValue={data?.departamento}
                    placeholder="Departamento"
                    icon={<LocationDepIcon className="h-6 w-6 text-gray-400" />}
                    disabled
                />

                <TextInput
                    name="infoMunicipio"
                    label="Municipio"
                    defaultValue={data?.municipio}
                    placeholder="Municipio"
                    icon={<LocationMunIcon className="h-6 w-6 text-gray-400" />}
                    disabled
                />
            </div>

            <Requirements className="sm:col-span-2" />
            <LegalNote {...legalNotes} />
        </section>
    );
};

export default EntityStep;
