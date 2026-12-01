import type { SelectOption } from '../types';
import type { GroupBase, MenuListProps } from 'react-select';

export type VirtualizedMenuListProps = MenuListProps<
    SelectOption,
    false,
    GroupBase<SelectOption>
> & {
    maxMenuHeight?: number;
    itemHeight?: number;
    max_menu_height?: number;
    item_height?: number;
};
