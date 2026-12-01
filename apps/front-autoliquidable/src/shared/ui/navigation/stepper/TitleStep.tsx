import type { ThemePalette } from '@shared/types/ThemePalette';

const TitleStep = ({
    current,
    labels,
    colors,
}: {
    current: number;
    labels: { primary: string; secondary?: string }[];
    colors: ThemePalette;
}) => {
    return (
        <article
            className="relative grid w-full grid-cols-[40px_1fr_40px] items-center justify-start gap-6 rounded-md px-4 py-2 sm:grid-cols-[25px_auto] sm:justify-center sm:gap-10 sm:px-0"
            style={{ backgroundColor: colors.base }}
        >
            <span className="fontInter text-primary flex min-h-10 min-w-10 items-center justify-center justify-self-end rounded-full bg-white p-0 text-lg font-semibold sm:min-h-fit sm:min-w-fit sm:bg-transparent sm:p-0 sm:text-white">
                {current + 1}.
            </span>
            <h2 className="justify-self-center text-center text-lg font-normal text-white sm:mr-12 sm:text-xl">
                {labels[current].primary} {labels[current].secondary}
            </h2>
        </article>
    );
};

export default TitleStep;
