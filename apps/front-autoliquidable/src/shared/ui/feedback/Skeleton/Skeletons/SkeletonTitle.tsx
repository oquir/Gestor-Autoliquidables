import Skeleton from '../Skeleton';
import type { ThemePalette } from '@shared/types/ThemePalette';

export const SkeletonTile = ({
    className = '',
    colors,
    isAnimated = true,
}: {
    className?: string;
    colors: ThemePalette;
    isAnimated?: boolean;
}) => <Skeleton className={className} isAnimated={isAnimated} colors={colors} />;

export default SkeletonTile;
