export type RadioProps = {
    label: string;
    name: string;
    value: string;
    checked?: boolean;
    defaultChecked?: boolean;
    disabled?: boolean;
    className?: string;
    id?: string;
    description?: string;
    required?: boolean;

    onChange?: (value: string, checked: boolean, e: React.ChangeEvent<HTMLInputElement>) => void;
};
