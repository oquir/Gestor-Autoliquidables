import { SkeletonMain, SkeletonLine, SkeletonStepper, SkeletonTitle } from '..';
import type { ThemePalette } from '@shared/types/ThemePalette';

const SkeletonForm = ({
    colors,
    isAnimated = true,
}: {
    colors: ThemePalette;
    isAnimated?: boolean;
}) => {
    return (
        <div className="flex flex-col gap-8">
            <main className="card flex flex-col gap-6 rounded-lg bg-white p-6 sm:rounded-lg">
                <header className="flex justify-center text-xl font-bold">
                    <SkeletonTitle className="h-8 w-60" isAnimated={isAnimated} colors={colors} />
                </header>

                <SkeletonStepper isAnimated={isAnimated} colors={colors} />
                <SkeletonLine
                    className="mx-auto mt-3 h-9 w-64"
                    isAnimated={isAnimated}
                    colors={colors}
                />

                <section>
                    <SkeletonMain isAnimated={isAnimated} colors={colors} />
                </section>
            </main>
        </div>
    );
};

export default SkeletonForm;
