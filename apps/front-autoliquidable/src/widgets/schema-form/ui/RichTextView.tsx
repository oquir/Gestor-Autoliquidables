import type { ReactNode } from 'react';
import { isEmptyRichText, safeHref } from '@shared/lib/form-runtime';
import type { RichTextContent, RichTextLeaf } from '@shared/types';

// Muestra contenido con formato; este JSON no trae ninguno todavia, pero el contrato lo permite.
const renderLeaf = (leaf: RichTextLeaf, key: number): ReactNode => {
    let node: ReactNode = leaf.text;

    if (leaf.bold) node = <strong>{node}</strong>;
    if (leaf.italic) node = <em>{node}</em>;
    if (leaf.underline) node = <u>{node}</u>;

    const href: string | undefined = safeHref(leaf.href);
    if (href) {
        node = (
            <a
                href={href}
                target="_blank"
                rel="noopener noreferrer"
                className="text-slate-700 underline"
            >
                {node}
            </a>
        );
    }

    return <span key={key}>{node}</span>;
};

// className cambia el texto (la ayuda de un campo va en blanco y chico).
const RichTextView = ({
    content,
    className = 'text-sm text-slate-700',
}: {
    content: RichTextContent | undefined;
    className?: string;
}) => {
    if (isEmptyRichText(content)) return null;

    return (
        <div className={`flex flex-col gap-1 ${className}`}>
            {(content ?? []).map((paragraph, index) => (
                // biome-ignore lint/suspicious/noArrayIndexKey: los parrafos no tienen id propio
                <p key={index}>
                    {paragraph.children.map((leaf, leafIndex) => renderLeaf(leaf, leafIndex))}
                </p>
            ))}
        </div>
    );
};

export default RichTextView;
