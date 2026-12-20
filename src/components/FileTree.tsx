import { useEffect, useMemo, useRef, useState } from 'react';
import {
    Check,
    ChevronDown,
    ChevronRight,
    Copy,
    File,
    FileCode2,
    FileJson,
    FileText,
    Folder,
    FolderOpen,
    FolderTree,
    Settings,
} from 'lucide-react';
import type { FileTreeNode, FileTreeSpec } from '../types/fileTree';

interface FileTreeProps {
    tree: FileTreeSpec;
}

function isFolderNode(node: FileTreeNode): boolean {
    if (node.kind) return node.kind === 'folder';
    return Array.isArray(node.children) || node.name.endsWith('/');
}

function cleanNodeName(name: string, isFolder: boolean): string {
    if (isFolder && name.endsWith('/')) return name.slice(0, -1);
    return name;
}

function formatAsciiTree(tree: FileTreeSpec): string {
    const lines: string[] = [];
    if (tree.root) {
        lines.push(tree.root.endsWith('/') ? tree.root : `${tree.root}/`);
    }

    const walk = (nodes: FileTreeNode[], prefix: string) => {
        nodes.forEach((node, idx) => {
            const isLast = idx === nodes.length - 1;
            const folder = isFolderNode(node);
            const displayName = folder
                ? `${cleanNodeName(node.name, true)}/`
                : node.name;
            const connector = isLast ? '└── ' : '├── ';
            const comment = node.comment ? `  # ${node.comment}` : '';
            lines.push(`${prefix}${connector}${displayName}${comment}`);
            if (folder && node.children && node.children.length > 0) {
                walk(node.children, `${prefix}${isLast ? '    ' : '│   '}`);
            }
        });
    };

    walk(tree.nodes, '');
    return lines.join('\n');
}

function collectDefaultCollapsed(
    nodes: FileTreeNode[],
    parentPath = '',
    acc: Record<string, boolean> = {},
): Record<string, boolean> {
    nodes.forEach((node, idx) => {
        const path = `${parentPath}/${idx}:${node.name}`;
        if (isFolderNode(node) && node.defaultCollapsed) {
            acc[path] = true;
        }
        if (node.children) {
            collectDefaultCollapsed(node.children, path, acc);
        }
    });
    return acc;
}

function FileKindIcon({ name }: { name: string }) {
    const lower = name.toLowerCase();
    const props = {
        size: 14,
        strokeWidth: 1.8,
        className: 'ft-icon ft-icon-file',
        'aria-hidden': true as const,
    };

    if (lower.endsWith('.json') || lower.endsWith('.jsonc')) {
        return <FileJson {...props} className="ft-icon ft-icon-json" />;
    }
    if (
        lower.endsWith('.tf') ||
        lower.endsWith('.tfvars') ||
        lower.endsWith('.hcl') ||
        lower.endsWith('.ts') ||
        lower.endsWith('.tsx') ||
        lower.endsWith('.js') ||
        lower.endsWith('.py') ||
        lower.endsWith('.go') ||
        lower.endsWith('.sh') ||
        lower.endsWith('.bash') ||
        lower.endsWith('.yaml') ||
        lower.endsWith('.yml') ||
        lower === 'dockerfile' ||
        lower.startsWith('dockerfile.') ||
        lower === 'makefile'
    ) {
        return <FileCode2 {...props} className="ft-icon ft-icon-code" />;
    }
    if (
        lower.endsWith('.conf') ||
        lower.endsWith('.cfg') ||
        lower.endsWith('.ini') ||
        lower.endsWith('.toml') ||
        lower.endsWith('.service') ||
        lower.endsWith('.env') ||
        lower.startsWith('.env.') ||
        lower.startsWith('.')
    ) {
        return <Settings {...props} className="ft-icon ft-icon-config" />;
    }
    if (lower.endsWith('.md') || lower.endsWith('.txt') || lower.endsWith('.log')) {
        return <FileText {...props} />;
    }
    return <File {...props} />;
}

interface TreeBranchProps {
    nodes: FileTreeNode[];
    parentPath: string;
    depth: number;
    collapsed: Record<string, boolean>;
    onToggle: (path: string) => void;
}

function TreeBranch({
    nodes,
    parentPath,
    depth,
    collapsed,
    onToggle,
}: TreeBranchProps) {
    return (
        <ul className={`ft-list ${depth > 0 ? 'ft-nested' : ''}`} role="group">
            {nodes.map((node, idx) => {
                const path = `${parentPath}/${idx}:${node.name}`;
                const folder = isFolderNode(node);
                const hasChildren = Boolean(node.children && node.children.length > 0);
                const isCollapsed = Boolean(collapsed[path]);
                const label = cleanNodeName(node.name, folder);

                return (
                    <li
                        key={path}
                        className="ft-item"
                        role="treeitem"
                        aria-expanded={folder && hasChildren ? !isCollapsed : undefined}
                    >
                        {folder ? (
                            <button
                                type="button"
                                className={`ft-row ft-row-folder ${
                                    node.highlight ? 'highlight' : ''
                                }`}
                                onClick={() => hasChildren && onToggle(path)}
                                disabled={!hasChildren}
                            >
                                <span className="ft-chevron" aria-hidden="true">
                                    {hasChildren ? (
                                        isCollapsed ? (
                                            <ChevronRight size={13} />
                                        ) : (
                                            <ChevronDown size={13} />
                                        )
                                    ) : (
                                        <span className="ft-chevron-spacer" />
                                    )}
                                </span>
                                {isCollapsed ? (
                                    <Folder
                                        size={14}
                                        strokeWidth={1.85}
                                        className="ft-icon ft-icon-folder"
                                        aria-hidden="true"
                                    />
                                ) : (
                                    <FolderOpen
                                        size={14}
                                        strokeWidth={1.85}
                                        className="ft-icon ft-icon-folder"
                                        aria-hidden="true"
                                    />
                                )}
                                <span className="ft-name ft-name-folder">{label}/</span>
                                {node.comment && (
                                    <span className="ft-comment"># {node.comment}</span>
                                )}
                            </button>
                        ) : (
                            <div className={`ft-row ${node.highlight ? 'highlight' : ''}`}>
                                <span className="ft-chevron" aria-hidden="true">
                                    <span className="ft-chevron-spacer" />
                                </span>
                                <FileKindIcon name={label} />
                                <span className="ft-name">{label}</span>
                                {node.comment && (
                                    <span className="ft-comment"># {node.comment}</span>
                                )}
                            </div>
                        )}

                        {folder && hasChildren && !isCollapsed && node.children && (
                            <TreeBranch
                                nodes={node.children}
                                parentPath={path}
                                depth={depth + 1}
                                collapsed={collapsed}
                                onToggle={onToggle}
                            />
                        )}
                    </li>
                );
            })}
        </ul>
    );
}

export function FileTree({ tree }: FileTreeProps) {
    const [collapsed, setCollapsed] = useState<Record<string, boolean>>(() =>
        collectDefaultCollapsed(tree.nodes),
    );
    const [copied, setCopied] = useState(false);
    const timerRef = useRef<number | null>(null);

    const ascii = useMemo(() => formatAsciiTree(tree), [tree]);

    useEffect(
        () => () => {
            if (timerRef.current) window.clearTimeout(timerRef.current);
        },
        [],
    );

    const handleToggle = (path: string) => {
        setCollapsed((prev) => ({ ...prev, [path]: !prev[path] }));
    };

    const handleCopy = async () => {
        try {
            await navigator.clipboard.writeText(ascii);
            setCopied(true);
            if (timerRef.current) window.clearTimeout(timerRef.current);
            timerRef.current = window.setTimeout(() => setCopied(false), 1800);
        } catch {
        }
    };

    return (
        <div className="file-tree-card">
            <div className="code-header">
                <div className="code-header-left">
                    <FolderTree
                        size={13}
                        className="ft-header-icon"
                        aria-hidden="true"
                    />
                    <span className="code-lang">{tree.title ?? 'file tree'}</span>
                    {tree.root && (
                        <>
                            <span className="code-sep" aria-hidden="true">
                                /
                            </span>
                            <span className="code-filename">{tree.root}</span>
                        </>
                    )}
                </div>
                <button
                    type="button"
                    className={`copy-btn ${copied ? 'copied' : ''}`}
                    onClick={handleCopy}
                    aria-label={copied ? 'Copied tree to clipboard' : 'Copy file tree'}
                >
                    {copied ? (
                        <Check size={13} strokeWidth={2.5} />
                    ) : (
                        <Copy size={13} />
                    )}
                    <span aria-live="polite">{copied ? 'Copied' : 'Copy'}</span>
                </button>
            </div>

            <div
                className="ft-body"
                role="tree"
                aria-label={tree.title ?? tree.root ?? 'File tree'}
            >
                <TreeBranch
                    nodes={tree.nodes}
                    parentPath=""
                    depth={0}
                    collapsed={collapsed}
                    onToggle={handleToggle}
                />
            </div>

            {tree.caption && <div className="diagram-caption">{tree.caption}</div>}
        </div>
    );
}
