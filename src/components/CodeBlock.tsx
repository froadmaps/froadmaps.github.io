import { useEffect, useMemo, useRef, useState } from 'react';
import { Check, Copy } from 'lucide-react';
import { highlightCode } from '../utils/highlightCode';

interface CodeBlockProps {
    language: string;
    filename?: string;
    code: string;
}

export function CodeBlock({ language, filename, code }: CodeBlockProps) {
    const [copied, setCopied] = useState(false);
    const timerRef = useRef<number | null>(null);
    const tokens = useMemo(
        () => highlightCode(code, language),
        [code, language],
    );

    useEffect(
        () => () => {
            if (timerRef.current) window.clearTimeout(timerRef.current);
        },
        [],
    );

    const handleCopy = async () => {
        try {
            await navigator.clipboard.writeText(code);
            setCopied(true);
            if (timerRef.current) window.clearTimeout(timerRef.current);
            timerRef.current = window.setTimeout(() => setCopied(false), 1800);
        } catch {
        }
    };

    return (
        <div className="code-block">
            <div className="code-header">
                <div className="code-header-left">
                    <span className="code-lang">{language}</span>
                    {filename && (
                        <>
                            <span className="code-sep" aria-hidden="true">
                                /
                            </span>
                            <span className="code-filename">{filename}</span>
                        </>
                    )}
                </div>
                <button
                    type="button"
                    className={`copy-btn ${copied ? 'copied' : ''}`}
                    onClick={handleCopy}
                    aria-label={copied ? 'Copied to clipboard' : 'Copy code'}
                >
                    {copied ? (
                        <Check size={13} strokeWidth={2.5} />
                    ) : (
                        <Copy size={13} />
                    )}
                    <span aria-live="polite">{copied ? 'Copied' : 'Copy'}</span>
                </button>
            </div>
            <pre className="code-pre">
                <code>
                    {tokens.map((tok, i) =>
                        tok.type === 'plain' ? (
                            tok.value
                        ) : (
                            <span key={i} className={`tok-${tok.type}`}>
                                {tok.value}
                            </span>
                        ),
                    )}
                </code>
            </pre>
        </div>
    );
}
