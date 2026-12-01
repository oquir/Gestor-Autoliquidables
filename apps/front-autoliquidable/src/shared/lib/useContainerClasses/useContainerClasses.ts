const useContainerClasses = (hasError: boolean, isOver: boolean, isDisabled: boolean) => {
    const baseClasses =
        'flex relative w-full rounded-xl border-2 border-dashed px-4 py-4 sm:py-5 min-h-20 text-slate-600';

    const borderClasses = hasError
        ? 'border-rose-400 bg-gray-55'
        : isOver
          ? 'border-[var(--brand)] bg-blue-50/50'
          : 'border-[#939393] bg-gray-55';

    const disabledClasses = isDisabled
        ? 'opacity-70 cursor-not-allowed grayscale bg-[repeating-linear-gradient(45deg,#f8fafc,#f8fafc_10px,#eef2f7_10px,#eef2f7_20px)] border-slate-300'
        : 'cursor-pointer';

    return [baseClasses, borderClasses, disabledClasses].join(' ');
};

export default useContainerClasses;
