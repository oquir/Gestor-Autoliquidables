import type React from 'react';
import { forwardRef, Children } from 'react';
import { FixedSizeList as List } from 'react-window';
import type { VirtualizedMenuListProps } from './types';

// Defaults internos (no exportar para no romper react-refresh)
const DEFAULT_MAX_MENU_HEIGHT = 300;
const DEFAULT_ITEM_HEIGHT = 40;

const VirtualizedMenuList = forwardRef<HTMLDivElement, VirtualizedMenuListProps>((props, ref) => {
    const { children, maxHeight, maxMenuHeight, itemHeight, max_menu_height, item_height } = props;

    // Normaliza children a array
    const items = Children.toArray(children);
    if (items.length === 0) return null;

    const rowHeight = itemHeight ?? item_height ?? DEFAULT_ITEM_HEIGHT;
    const menuMax = maxHeight ?? maxMenuHeight ?? max_menu_height ?? DEFAULT_MAX_MENU_HEIGHT;
    const height = Math.min(menuMax, items.length * rowHeight);

    // Envolvemos el List en un div para que el ref sea el root esperado por react-select
    return (
        <div ref={ref}>
            <List
                height={height}
                itemCount={items.length}
                itemSize={rowHeight}
                itemData={items}
                width="100%"
            >
                {({ index, style, data }) => (
                    <div style={style}>{data[index] as React.ReactNode}</div>
                )}
            </List>
        </div>
    );
});

export default VirtualizedMenuList;
