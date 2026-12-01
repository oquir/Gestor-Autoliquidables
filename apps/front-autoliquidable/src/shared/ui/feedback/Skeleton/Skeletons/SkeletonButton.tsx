import type { ThemePalette } from '@shared/types/ThemePalette';
import Skeleton from '../Skeleton';

const SkeletonButton = ({
    className = '',
    colors,
    isAnimated = true,
}: {
    className?: string;
    colors: ThemePalette;
    isAnimated?: boolean;
}) => (
    <Skeleton
        className={['h-10 w-32', className].join(' ')}
        rounded="lg"
        isAnimated={isAnimated}
        colors={colors}
    />
);

export default SkeletonButton;
