import { useEffect, useState } from 'react';
import { Check, Copy, ExternalLink, X } from 'lucide-react';

export interface SourceModalData {
  title: string;
  filePath: string;
  language: string;
  caption: string;
  code: string;
  repoUrl?: string;
}

interface SourceModalProps {
  source: SourceModalData | null;
  onClose: () => void;
}

export function SourceModal({ source, onClose }: SourceModalProps) {
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    setCopied(false);
    if (!source) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [source, onClose]);

  if (!source) return null;

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(source.code);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  };

  return (
    <div
      className="modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-label={`Source code: ${source.title}`}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="source-modal">
        <div className="source-modal__head">
          <div style={{ minWidth: 0 }}>
            <div className="mono" style={{ fontSize: '0.84rem', color: 'var(--signal-cyan)' }}>
              {source.title}
            </div>
            <div
              className="mono"
              style={{ fontSize: '0.74rem', color: 'var(--ink-muted)', wordBreak: 'break-all' }}
            >
              {source.filePath} · {source.language}
            </div>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexShrink: 0 }}>
            <button type="button" className="sys-btn" onClick={handleCopy}>
              {copied ? <Check size={14} aria-hidden="true" /> : <Copy size={14} aria-hidden="true" />}
              <span>{copied ? 'Copied' : 'Copy'}</span>
            </button>
            {source.repoUrl && (
              <a
                href={source.repoUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="sys-btn sys-btn--primary"
              >
                <ExternalLink size={14} aria-hidden="true" />
                <span>Repo</span>
              </a>
            )}
            <button
              type="button"
              className="sys-btn"
              aria-label="Close source viewer"
              onClick={onClose}
            >
              <X size={15} aria-hidden="true" />
            </button>
          </div>
        </div>

        <div
          style={{
            padding: '10px 16px',
            borderBottom: '1px solid var(--rule-hairline)',
            fontSize: '0.84rem',
            color: 'var(--ink-secondary)',
          }}
        >
          {source.caption}
        </div>

        <pre className="source-modal__pre">
          <code>{source.code}</code>
        </pre>

        <span className="sr-only" aria-live="polite">
          {copied ? 'Source snippet copied to clipboard' : ''}
        </span>
      </div>
    </div>
  );
}
