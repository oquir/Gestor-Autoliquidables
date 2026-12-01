const Label = ({
    htmlFor,
    children,
    required,
}: {
    htmlFor: string;
    children: React.ReactNode;
    required?: boolean;
}) => {
    return (
        <label htmlFor={htmlFor} className="mb-1.5 block text-sm text-slate-700">
            {required && <span className="mr-0.5 align-middle text-rose-600">*</span>}
            {children}
        </label>
    );
};

export default Label;
