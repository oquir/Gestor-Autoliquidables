import type { LegalNoteProps } from '../../../../types/LegalNotes';

const LegalNote = ({ title, content, className }: LegalNoteProps) => {
    return (
        <section
            className={['w-full overflow-hidden bg-white', className].filter(Boolean).join(' ')}
        >
            <div className="bg-gray-75 px-4 py-2 text-center">
                <p className="text-xs font-semibold text-white md:text-xs">{title}</p>
            </div>

            <div className="px-0 pt-2">
                <p className="text-justify text-xs leading-relaxed text-slate-600 md:text-xs">
                    {content}
                </p>
            </div>
        </section>
    );
};

export default LegalNote;
