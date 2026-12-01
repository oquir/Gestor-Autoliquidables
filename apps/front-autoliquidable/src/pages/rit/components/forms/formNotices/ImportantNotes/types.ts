export type ImportantNotesProps = {
    title?: string;
    salutation?: string;
    children?: React.ReactNode;
    emphasis?: string;
    className?: string;
    icon?: React.ReactNode;
    role?: 'status' | 'alert' | 'none';
};
