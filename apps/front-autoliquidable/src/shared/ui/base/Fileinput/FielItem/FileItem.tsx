import { RemoveIcon } from '@shared/icons';
import { formatBytes } from '../FileInput.utils';

const FileItem = ({
    file,
    index,
    isDisabled,
    onRemove,
}: {
    file: File;
    index: number;
    isDisabled: boolean;
    onRemove: (index: number) => void;
}) => (
    <div
        className="group flex min-w-0 items-center justify-between gap-2 rounded-xl border border-slate-200 bg-white/90 px-3 py-2 text-xs text-slate-700 shadow-sm"
        onClick={(e) => e.stopPropagation()}
        title={`${file.name} • ${formatBytes(file.size)}`}
    >
        <div className="min-w-0 flex-1">
            <div className="truncate font-medium text-slate-800">{file.name}</div>
            <div className="mt-0.5 text-[11px] text-slate-500">{formatBytes(file.size)}</div>
        </div>

        <button
            type="button"
            disabled={isDisabled}
            aria-disabled={isDisabled || undefined}
            aria-label={`Eliminar ${file.name}`}
            className={[
                'inline-flex shrink-0 items-center justify-center rounded-full px-1 py-1 text-[11px] font-medium transition',
                isDisabled
                    ? 'cursor-not-allowed bg-rose-100 text-rose-300'
                    : 'cursor-pointer bg-rose-100 text-rose-700 hover:bg-rose-200 hover:text-rose-800',
            ].join(' ')}
            onClick={(e) => {
                e.stopPropagation();
                onRemove(index);
            }}
        >
            <RemoveIcon className="h-4" />
        </button>
    </div>
);

export default FileItem;
