export const CHIP_BASE_CLASSES: string =
    'rounded-md px-3 py-1.5 text-xs transition-colors hover:cursor-pointer disabled:cursor-not-allowed disabled:opacity-50';

export const OPTION_ROW_CLASSES: string =
    'flex items-center gap-2 text-sm text-slate-700 hover:cursor-pointer';

export const STACKED_OPTIONS_CLASSES: string = 'flex flex-col gap-1';

// wrap y no nowrap: en linea es preferencia de disposicion, no promesa de que entren todas.
export const INLINE_OPTIONS_CLASSES: string = 'flex flex-wrap items-center gap-x-4 gap-y-1';

// Un calculado o bloqueado es solo lectura (se enfoca y el lector llega a su valor) pero se ve como
// antes, apagado. Por atributo y no con read-only:, que tambien pinta selects y casillas.
export const READONLY_CLASSES: string = '[&[readonly]]:bg-zinc-200 [&[readonly]]:text-gray-500';
