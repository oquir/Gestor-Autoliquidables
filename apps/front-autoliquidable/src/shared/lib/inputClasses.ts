const inputClasses = (hasErr: boolean) => {
    return [
        'w-full bg-gray-25 px-3 py-2 text-slate-800 rounded-md',
        'placeholder:text-zinc-400 transition',
        'disabled:bg-zinc-200 disabled:text-gray-500 disabled:cursor-not-allowed disabled:placeholder-gray-400',
        'border-[0px] shadow-none outline-none',
        hasErr
            ? 'border-rose-500 border-[1px] focus:border-rose-600 focus:ring-4 focus:ring-rose-100'
            : 'border-slate-300 border-[0px] hover:border-slate-400 focus:border-blue-600 focus:ring-4 focus:ring-blue-100',
    ].join(' ');
};

export default inputClasses;
