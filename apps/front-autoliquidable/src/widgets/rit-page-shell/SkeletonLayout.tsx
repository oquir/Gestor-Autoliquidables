import Banner from './Banner';
import Title from './Title';
import { SkeletonForm, SkeletonNav, SkeletonButton } from '@shared/ui/feedback';
import type { ThemePalette } from '@shared/types/ThemePalette';

const SkeletonLayout = ({
    isAnimated = true,
    colors,
}: {
    isAnimated?: boolean;
    colors: ThemePalette;
}) => {
    return (
        <div className="bg-gray-25 min-h-screen">
            <div className="mx-auto flex max-w-3xl flex-col gap-8 px-4 py-8">
                <header className="flex flex-col items-center gap-5">
                    <Title typeLabel={'inscripcion'} />
                    <Banner />
                </header>

                <aside>
                    <SkeletonNav isAnimated={isAnimated} colors={colors} />
                    <SkeletonForm isAnimated={isAnimated} colors={colors} />
                </aside>

                <footer className="flex items-center justify-center gap-4">
                    <SkeletonButton isAnimated={isAnimated} className="w-24" colors={colors} />
                    <SkeletonButton isAnimated={isAnimated} className="w-32" colors={colors} />
                </footer>
            </div>
        </div>
    );
};

export default SkeletonLayout;
