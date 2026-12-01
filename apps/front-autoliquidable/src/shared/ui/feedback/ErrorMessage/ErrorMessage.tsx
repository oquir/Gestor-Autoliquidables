import { memo } from 'react';

const ErrorMessage = memo(
    ({
        name,
        hasError,
        errorMessage,
        helperText,
    }: {
        name: string;
        hasError: boolean;
        errorMessage?: string;
        helperText?: string;
    }) => {
        const content = hasError ? errorMessage || 'error' : helperText || '\u00A0';
        const isVisible = hasError || !!helperText;

        return (
            <p
                id={`${name}-${hasError ? 'error' : 'helper'}`}
                role={hasError ? 'alert' : undefined}
                aria-live={hasError ? 'polite' : undefined}
                className={`min-h-[1.25rem] text-xs transition-opacity duration-200 ${
                    hasError
                        ? 'font-medium text-rose-600'
                        : isVisible
                          ? 'text-slate-500'
                          : 'text-slate-500 opacity-0'
                }`}
            >
                {content}
            </p>
        );
    }
);

ErrorMessage.displayName = 'ErrorMessage';

export default ErrorMessage;
