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

  const lines = source.code.split('\n');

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
      className="viewsrc"
      role="dialog"
      aria-modal="true"
      aria-label={`Source code: ${source.title}`}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="viewsrc__card">
        <div className="viewsrc__head">
          <div style={{ minWidth: 0 }}>
            <div style={{ color: 'var(--cyan)', fontWeight: 700 }}>{source.title}</div>
            <div style={{ fontSize: 11, color: 'var(--ink-muted)', wordBreak: 'break-all' }}>
              {source.filePath} · {source.language}
            </div>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexShrink: 0 }}>
            <button type="button" className="neo-btn neo-btn--dark" onClick={handleCopy}>
              {copied ? <Check size={13} aria-hidden="true" /> : <Copy size={13} aria-hidden="true" />}
              <span>{copied ? 'copied' : 'copy'}</span>
            </button>
            {source.repoUrl && (
              <a
                href={source.repoUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="neo-btn neo-btn--cyan"
              >
                <ExternalLink size={13} aria-hidden="true" />
                <span>repo</span>
              </a>
            )}
            <button
              type="button"
              className="neo-btn neo-btn--dark"
              aria-label="Close source viewer"
              onClick={onClose}
            >
              <X size={14} aria-hidden="true" />
            </button>
          </div>
        </div>

        <div className="viewsrc-note">
          // {source.caption} ({lines.length} lines)
        </div>

        <div className="viewsrc__scroll">
          {lines.map((line, i) => (
            <div key={i} className="viewsrc__line">
              <span className="viewsrc__ln">{i + 1}</span>
              <span style={{ whiteSpace: 'pre' }}>{line || ' '}</span>
            </div>
          ))}
        </div>

        <span className="sr-only" aria-live="polite">
          {copied ? 'Source snippet copied to clipboard' : ''}
        </span>
      </div>
    </div>
  );
}
