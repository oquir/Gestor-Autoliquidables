import { useState } from 'react';

const useDragAndDrop = (isDisabled: boolean) => {
    const [isOver, setIsOver] = useState(false);

    const handleDragOver = (e: React.DragEvent<HTMLDivElement>) => {
        if (isDisabled) return;
        e.preventDefault();
        setIsOver(true);
    };

    const handleDragLeave = () => {
        if (isDisabled) return;
        setIsOver(false);
    };

    return { isOver, handleDragOver, handleDragLeave, setIsOver };
};

export default useDragAndDrop;
