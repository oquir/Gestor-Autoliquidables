import Skeleton from '../Skeleton';
import type { ThemePalette } from '@shared/types/ThemePalette';

const SkeletonNav = ({
    colors,
    isAnimated = true,
}: {
    colors: ThemePalette;
    isAnimated?: boolean;
}) => {
    return (
        <div className="mx-auto mb-8 flex flex-row items-center justify-center gap-2 rounded-lg bg-white py-2 sm:mb-0 sm:max-w-xl sm:justify-evenly sm:gap-3 sm:rounded-b-none md:w-full">
            {Array.from({ length: 3 }).map((_, i) => (
                <Skeleton
                    key={i}
                    colors={colors}
                    isAnimated={isAnimated}
                    className="h-9 w-44 rounded-lg"
                />
            ))}
        </div>
    );
};

export default SkeletonNav;
