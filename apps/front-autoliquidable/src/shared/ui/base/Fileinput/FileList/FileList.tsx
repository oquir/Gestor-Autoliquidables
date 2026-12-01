import FileItem from '../FielItem/FileItem';

const FileList = ({
    files,
    isDisabled,
    onRemoveFile,
}: {
    files: FileList;
    isDisabled: boolean;
    onRemoveFile: (index: number) => void;
}) => (
    <div className="relative grid w-full grid-cols-1 gap-2">
        {Array.from(files).map((file, index) => (
            <FileItem
                key={`${file.name}-${file.size}-${index}`}
                file={file}
                index={index}
                isDisabled={isDisabled}
                onRemove={onRemoveFile}
            />
        ))}
    </div>
);

export default FileList;
