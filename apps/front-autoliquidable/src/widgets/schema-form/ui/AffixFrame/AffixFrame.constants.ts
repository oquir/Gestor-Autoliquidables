// El marco hace de input (fondo, borde y foco, los mismos de inputClasses) y el input de adentro es
// transparente: el $ se lee dentro de la caja.
export const FRAME_BASE_CLASSES: string =
    'flex w-full items-center gap-1.5 rounded-md bg-gray-25 px-3 transition has-[:disabled]:cursor-not-allowed has-[:disabled]:bg-zinc-200 has-[input[readonly]]:bg-zinc-200';

export const FRAME_IDLE_CLASSES: string =
    'border-[0px] focus-within:ring-4 focus-within:ring-blue-100';

export const FRAME_INVALID_CLASSES: string =
    'border-[1px] border-rose-500 focus-within:border-rose-600 focus-within:ring-4 focus-within:ring-rose-100';

export const AFFIX_CLASSES: string = 'shrink-0 select-none text-sm text-slate-500';

export const AFFIX_INPUT_CLASSES: string =
    'min-w-0 flex-1 bg-transparent py-2 text-slate-800 outline-none placeholder:text-zinc-400 disabled:cursor-not-allowed disabled:text-gray-500';
