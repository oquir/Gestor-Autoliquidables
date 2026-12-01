import type { HiddenFileInputProps } from '../types';

const HiddenFileInput = ({
    name,
    accept,
    multiple,
    hasError,
    isDisabled,
    inputRef,
    onChange,
    onBlur,
    ...rest
}: HiddenFileInputProps & Record<string, unknown>) => (
    <input
        ref={inputRef}
        id={name}
        type="file"
        accept={accept}
        multiple={multiple}
        onChange={onChange}
        onBlur={onBlur}
        onClick={(e) => e.stopPropagation()}
        aria-invalid={hasError || undefined}
        disabled={isDisabled}
        className={[
            'absolute inset-0 z-0 h-full w-full opacity-0',
            isDisabled ? 'cursor-not-allowed' : 'cursor-pointer',
        ].join(' ')}
        {...rest}
    />
);

export default HiddenFileInput;
