export interface TabButtonProps {
    id: string;
    label: string;
    isActive: boolean;
    hasError: boolean;
    controls: string;
    onClick: () => void;
    bgColor: string;
}
