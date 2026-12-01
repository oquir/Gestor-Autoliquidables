import { AlertIcon } from '@shared/icons';
import type { ImportantNotesProps } from './types';

const ImportantNotes = ({
    title = 'Importante',
    salutation = 'Señor usuario:',
    children = (
        <>
            La respuesta a su solicitud será emitida en un plazo máximo de 15 días hábiles. Una vez
            aprobada.
        </>
    ),
    emphasis = 'Es muy importante que diligencie toda la información correctamente.',
    className = '',
    icon,
    role = 'status',
}: ImportantNotesProps) => {
    return (
        <section
            role={role}
            aria-labelledby="important-notice-title"
            className={[
                'border-gray-25 bg-gray-25 rounded-md border',
                'px-6 py-6 sm:px-10 sm:py-8',
                'text-center',
                className,
            ]
                .filter(Boolean)
                .join(' ')}
        >
            <div className="flex items-center justify-center">{icon ?? <AlertIcon />}</div>

            <h3 id="important-notice-title" className="text-[27px] font-bold text-slate-800">
                {title}
            </h3>
            <hr className="mx-auto my-4 w-20 border-t-2 border-slate-700" />

            <p className="mt-2 text-[16px] font-semibold text-slate-700">{salutation}</p>
            <p className="mx-auto mt-1 max-w-prose text-[13px] text-balance text-slate-700">
                {children}
            </p>
            <p className="mt-4 text-[15px] font-semibold text-balance text-slate-800">{emphasis}</p>
        </section>
    );
};

export default ImportantNotes;
