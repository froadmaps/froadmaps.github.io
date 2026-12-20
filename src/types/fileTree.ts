export interface FileTreeNode {
    name: string;
    kind?: 'file' | 'folder';
    children?: FileTreeNode[];
    comment?: string;
    highlight?: boolean;
    defaultCollapsed?: boolean;
}

export interface FileTreeSpec {
    title?: string;
    root?: string;
    caption?: string;
    nodes: FileTreeNode[];
}
