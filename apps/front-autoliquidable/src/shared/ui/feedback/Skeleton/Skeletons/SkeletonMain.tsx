import Skeleton from '../Skeleton';
import type { ThemePalette } from '@shared/types/ThemePalette';

const SkeletonMain = ({
    rows = 1,
    colors,
    isAnimated = true,
}: {
    rows?: number;
    colors: ThemePalette;
    isAnimated?: boolean;
}) => {
    const totalItems = rows * 2;

    return (
        <div className="flex flex-col gap-6">
            <div className="grid gap-x-4 gap-y-3 sm:grid-cols-2">
                {Array.from({ length: totalItems }).map((_, i) => (
                    <div key={i} className="mb-10 space-y-2">
                        <Skeleton className="h-4 w-32" isAnimated={isAnimated} colors={colors} />
                        <Skeleton
                            className="h-10 w-full"
                            isAnimated={isAnimated}
                            rounded="lg"
                            colors={colors}
                        />
                    </div>
                ))}
                <div className="sm:col-span-2">
                    <Skeleton
                        className="h-52 w-full"
                        isAnimated={isAnimated}
                        rounded="lg"
                        colors={colors}
                    />
                </div>

                <div className="sm:col-span-2">
                    <Skeleton
                        className="h-32 w-full"
                        isAnimated={isAnimated}
                        rounded="lg"
                        colors={colors}
                    />
                </div>
            </div>
        </div>
    );
};

export default SkeletonMain;
