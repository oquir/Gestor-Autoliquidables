import Skeleton from '../Skeleton';
import type { ThemePalette } from '@shared/types/ThemePalette';

export const SkeletonLine = ({
    className = '',
    colors,
    isAnimated = true,
}: {
    className?: string;
    colors: ThemePalette;
    isAnimated?: boolean;
}) => (
    <Skeleton
        className={['h-4 w-full', className].join(' ')}
        isAnimated={isAnimated}
        colors={colors}
    />
);

export default SkeletonLine;
