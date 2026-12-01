const Button = ({
    label,
    type = 'button',
    onClick,
    disabled = false,
    className = '',
    children,
}: {
    label: string;
    type?: 'button' | 'submit' | 'reset';
    onClick?: () => void;
    disabled?: boolean;
    className?: string;
    children?: React.ReactNode;
}) => {
    return (
        <button
            type={type}
            onClick={onClick}
            disabled={disabled}
            className={`flex items-center rounded-md px-4 py-2 font-semibold transition-colors disabled:opacity-50 ${className}`}
        >
            {label}
            {children && <span>{children}</span>}
        </button>
    );
};

export default Button;
