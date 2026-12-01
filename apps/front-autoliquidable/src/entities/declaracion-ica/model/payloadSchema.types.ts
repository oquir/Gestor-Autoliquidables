export type SchemaNodeType = 'string' | 'number' | 'boolean' | 'object' | 'array';

export interface SchemaNode {
    key: string;
    type: SchemaNodeType;
    children?: SchemaNode[];
    items?: SchemaNode;
    // Lo pone quien envia (el front) o el backend, nunca el formulario.
    providedByHost?: boolean;
}

export interface SchemaLeaf {
    path: string;
    type: SchemaNodeType;
    providedByHost?: boolean;
    arrayPath?: string;
}
