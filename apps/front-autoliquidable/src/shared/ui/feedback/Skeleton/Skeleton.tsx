import type React from 'react';
import type { ThemePalette } from '@shared/types/ThemePalette';

type Props = {
    className?: string;
    as?: keyof React.JSX.IntrinsicElements;
    rounded?: 'none' | 'sm' | 'md' | 'lg' | 'xl' | '2xl' | 'full';
    colors: ThemePalette;
    isAnimated?: boolean;
};

const roundMap = {
    none: 'rounded-none',
    sm: 'rounded-sm',
    md: 'rounded-md',
    lg: 'rounded-lg',
    xl: 'rounded-xl',
    '2xl': 'rounded-2xl',
    full: 'rounded-full',
} as const;

const Skeleton = ({
    className = '',
    as: Tag = 'div',
    rounded = 'md',
    colors,
    isAnimated = true,
}: Props) => {
    const style: React.CSSProperties = {
        '--bg-base': colors.base,
        '--bg-dark': colors.dark,
        '--bg-light': colors.light,
    } as React.CSSProperties;

    // Si no está animado, usamos directamente el color base sin animación
    const combinedClassName = [
        isAnimated
            ? 'animate-pulse bg-[var(--bg-light)] opacity-80 dark:bg-[var(--bg-base)]'
            : 'bg-[var(--bg-base)]',
        roundMap[rounded],
        className,
    ].join(' ');

    return <Tag style={style} className={combinedClassName} aria-hidden="true" />;
};

Skeleton.displayName = 'Skeleton';

export default Skeleton;
