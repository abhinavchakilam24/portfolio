import { useState } from 'react';
import { Check, Copy, Download, ExternalLink, FileText, Terminal } from 'lucide-react';
import { resolveAppPath } from '../core/routes';
import { PROFILE } from '../data/portfolio';

interface SshConnectWorldProps {
  emailCopied: boolean;
  onCopyEmail: () => void;
  onPlainSpec: () => void;
  onHandshake: () => void;
}

export function SshConnectWorld({
  emailCopied,
  onCopyEmail,
  onPlainSpec,
  onHandshake,
}: SshConnectWorldProps) {
  const [authed, setAuthed] = useState(false);

  return (
    <div className="ssh-world">
      <div className="ssh-inner">
        <h2 className="ssh-title">CONNECT :: TTY1.</h2>
        <p style={{ color: '#8b949e', fontSize: 13, marginTop: 6 }}>
          open to systems, distributed infrastructure, database, and backend engineering roles.
        </p>

        <div className="ssh-card">
          <div className="ssh-card__main">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '2px solid #2b261d', paddingBottom: 10 }}>
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: 8, color: 'var(--cyan)', fontWeight: 700 }}>
                <Terminal size={14} aria-hidden="true" />
                <span>ssh abhinav@chakilam.sys</span>
              </span>
              <span style={{ fontSize: 11.5, color: 'var(--green)' }}>
                {PROFILE.location} · MS CS Jan &apos;27
              </span>
            </div>

            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10, paddingTop: 6 }}>
              <a
                href={resolveAppPath(PROFILE.resumeUrl)}
                target="_blank"
                rel="noopener noreferrer"
                className="neo-btn neo-btn--amber"
              >
                <Download size={13} aria-hidden="true" />
                <span>Original Résumé PDF</span>
              </a>

              <button type="button" className="neo-btn neo-btn--cyan" onClick={onCopyEmail}>
                {emailCopied ? <Check size={13} aria-hidden="true" /> : <Copy size={13} aria-hidden="true" />}
                <span>{emailCopied ? 'copied email' : PROFILE.email}</span>
              </button>

              <a
                href={PROFILE.githubUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="neo-btn neo-btn--dark"
              >
                <span>GitHub</span>
                <ExternalLink size={12} aria-hidden="true" />
              </a>

              <a
                href={PROFILE.linkedinUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="neo-btn neo-btn--dark"
              >
                <span>LinkedIn</span>
                <ExternalLink size={12} aria-hidden="true" />
              </a>

              <button type="button" className="neo-btn neo-btn--dark" onClick={onPlainSpec}>
                <FileText size={12} aria-hidden="true" />
                <span>Plain Spec</span>
              </button>
            </div>
          </div>

          <button
            type="button"
            className="ssh-card__auth"
            style={{
              background: authed ? 'var(--green)' : '#1a1216',
              color: authed ? '#041209' : 'var(--coral)',
            }}
            onClick={() => {
              setAuthed(true);
              onHandshake();
            }}
          >
            <div style={{ fontSize: 11, fontWeight: 800 }}>SSH KEY EXCHANGE</div>
            <div style={{ fontFamily: 'var(--display)', fontSize: 20, lineHeight: 1.05 }}>
              {authed ? 'VERIFIED ✓' : 'PING HANDSHAKE'}
            </div>
            <div style={{ fontSize: 11 }}>
              {authed ? 'secret unlocked' : 'click to test link'}
            </div>
          </button>
        </div>
      </div>
    </div>
  );
}
