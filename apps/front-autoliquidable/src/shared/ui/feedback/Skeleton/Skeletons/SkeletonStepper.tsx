import Skeleton from '../Skeleton';
import type { ThemePalette } from '@shared/types/ThemePalette';
import { useIsMobile } from '@shared/lib/useIsMobile/useIsMobile';

const SkeletonStepper = ({
    colors,
    steps = 6,
    isAnimated = true,
}: {
    colors: ThemePalette;
    steps?: number;
    isAnimated?: boolean;
}) => {
    const isMobile = useIsMobile({ breakpoint: 640 });
    const visibleSteps = isMobile ? 3 : steps;

    const Step = () => (
        <div className="flex w-full flex-col items-center gap-1 sm:gap-2">
            <Skeleton className="h-5 w-8" isAnimated={isAnimated} rounded="full" colors={colors} />
            <Skeleton
                className="h-2 w-12 sm:h-2 sm:w-16 md:h-2 md:w-24"
                isAnimated={isAnimated}
                rounded="full"
                colors={colors}
            />
            <Skeleton
                className="h-3 w-14 sm:h-2 sm:w-16 md:h-3 md:w-24"
                isAnimated={isAnimated}
                rounded="md"
                colors={colors}
            />
        </div>
    );

    return (
        <div className="mobile:justify-center flex h-24 items-center justify-between gap-4 sm:justify-between">
            {Array.from({ length: visibleSteps }).map((_, i) => (
                <Step key={i} />
            ))}
        </div>
    );
};

export default SkeletonStepper;
