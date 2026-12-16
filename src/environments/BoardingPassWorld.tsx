import { useState } from 'react';
import { Check, Copy, ExternalLink, FileText } from 'lucide-react';
import { PROFILE } from '../data/portfolio';

interface BoardingPassWorldProps {
  emailCopied: boolean;
  onCopyEmail: () => void;
  onPlainSpec: () => void;
  onTearStub: () => void;
}

export function BoardingPassWorld({
  emailCopied,
  onCopyEmail,
  onPlainSpec,
  onTearStub,
}: BoardingPassWorldProps) {
  const [torn, setTorn] = useState(false);

  return (
    <div className="bp-world">
      <div className="bp-inner">
        <h2 className="bp-title">LAST CALL.</h2>
        <div
          style={{
            fontFamily: 'var(--hand)',
            fontSize: 24,
            color: 'var(--amber)',
            marginTop: 4,
          }}
        >
          systems · distributed consensus · kernel · infrastructure →
        </div>

        <div className="bp-ticket">
          <div className="bp-main">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '2px solid #000', paddingBottom: 8 }}>
              <strong style={{ fontSize: 14, letterSpacing: '0.08em' }}>CHAKILAM AIR · AC-2027</strong>
              <span style={{ fontSize: 12, fontWeight: 700 }}>SBU → YOUR TEAM</span>
            </div>

            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 24, fontSize: 12 }}>
              <div>
                <div style={{ color: '#6b6557', fontSize: 10 }}>PASSENGER</div>
                <strong style={{ fontSize: 15 }}>{PROFILE.name.toUpperCase()}</strong>
              </div>
              <div>
                <div style={{ color: '#6b6557', fontSize: 10 }}>GATE</div>
                <strong style={{ fontSize: 15 }}>HIRE</strong>
              </div>
              <div>
                <div style={{ color: '#6b6557', fontSize: 10 }}>SEAT</div>
                <strong style={{ fontSize: 15 }}>1A</strong>
              </div>
              <div>
                <div style={{ color: '#6b6557', fontSize: 10 }}>STATUS</div>
                <strong style={{ fontSize: 15, color: '#0e7490' }}>MS CS JAN &apos;27</strong>
              </div>
            </div>

            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, paddingTop: 6 }}>
              <button type="button" className="neo-btn neo-btn--cyan" onClick={onCopyEmail}>
                {emailCopied ? <Check size={13} aria-hidden="true" /> : <Copy size={13} aria-hidden="true" />}
                <span>{emailCopied ? 'copied email' : PROFILE.email}</span>
              </button>
              <a
                href={PROFILE.githubUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="neo-btn"
              >
                <span>GitHub</span>
                <ExternalLink size={12} aria-hidden="true" />
              </a>
              <a
                href={PROFILE.linkedinUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="neo-btn"
              >
                <span>LinkedIn</span>
                <ExternalLink size={12} aria-hidden="true" />
              </a>
              <button type="button" className="neo-btn" onClick={onPlainSpec}>
                <FileText size={12} aria-hidden="true" />
                <span>Print Spec / PDF</span>
              </button>
            </div>
          </div>

          <button
            type="button"
            className={`bp-stub${torn ? ' bp-stub--torn' : ''}`}
            onClick={() => {
              setTorn(true);
              onTearStub();
            }}
          >
            <div style={{ fontSize: 11, fontWeight: 800 }}>BOARDING STUB</div>
            <div style={{ fontFamily: 'var(--display)', fontSize: 22, lineHeight: 1 }}>
              {torn ? 'CLEARED ✓' : '← TEAR ME'}
            </div>
            <div style={{ fontSize: 11 }}>{torn ? 'secret unlocked' : 'click to detach'}</div>
          </button>
        </div>
      </div>
    </div>
  );
}
