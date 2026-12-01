import { components } from 'react-select';
import type { GroupBase, OptionProps } from 'react-select';
import type { SelectOption } from '../types';

const CustomOption = (props: OptionProps<SelectOption, false, GroupBase<SelectOption>>) => {
    return (
        <components.Option {...props}>
            <div className="flex cursor-pointer flex-col">
                <span
                    className="overflow-hidden text-sm text-ellipsis whitespace-nowrap"
                    title={`${props.data.codigo} - ${props.data.label}`}
                >
                    {props.data.codigo} - {props.data.label}
                </span>
            </div>
        </components.Option>
    );
};

export default CustomOption;
