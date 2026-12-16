import { useState } from 'react';
import { EDUCATION, PROFILE } from '../data/portfolio';

export function KernelEduWorld() {
  const [flipped, setFlipped] = useState(false);
  const ms = EDUCATION[0]!;
  const btech = EDUCATION[1]!;

  return (
    <div className="kedu-world">
      <div className="kedu-inner">
        <div
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            justifyContent: 'space-between',
            alignItems: 'flex-start',
            gap: 12,
            marginBottom: 20,
          }}
        >
          <div>
            <h2 className="kedu-title">DMESG :: EDUCATION.</h2>
            <p style={{ color: '#8b949e', fontSize: 12.5, marginTop: 4 }}>
              boot ring-buffer &amp; degree specs. click the spec module to inspect coursework.
            </p>
          </div>
          <span className="kedu-cert">AWS SAA-C03 · VERIFIED</span>
        </div>

        <div className="kedu-grid">
          {/* Interactive SBU Spec Card */}
          <button
            type="button"
            className="kedu-card"
            aria-pressed={flipped}
            onClick={() => setFlipped((v) => !v)}
          >
            {!flipped ? (
              <>
                <div style={{ display: 'flex', justifyContent: 'space-between', width: '100%', fontSize: 11, fontWeight: 700, color: '#22d3ee' }}>
                  <span>NODE 0 :: STONY BROOK UNIVERSITY</span>
                  <span>2025 – 2027</span>
                </div>
                <div>
                  <div style={{ fontSize: 22, fontWeight: 800, color: 'var(--ink)' }}>{PROFILE.name}</div>
                  <div style={{ fontSize: 13, color: 'var(--ink-soft)', marginTop: 4 }}>{ms.degree}</div>
                </div>
                <div style={{ fontSize: 11.5, color: 'var(--green)' }}>
                  ↻ click to inspect graduate coursework
                </div>
              </>
            ) : (
              <>
                <div style={{ fontSize: 11, fontWeight: 800, color: 'var(--amber)' }}>
                  /PROC/COURSEWORK · SBU MS CS
                </div>
                <ul style={{ margin: 0, paddingLeft: 18, fontSize: 12.5, lineHeight: 1.6, color: 'var(--ink)' }}>
                  {ms.coursework.map((c) => (
                    <li key={c}>{c}</li>
                  ))}
                </ul>
                <div style={{ fontSize: 11, color: '#8b949e' }}>↻ click to return</div>
              </>
            )}
          </button>

          {/* Kernel Log Ring-Buffer */}
          <div className="kedu-log">
            <div>
              <span style={{ color: 'var(--green)' }}>[ 0.0012 ]</span>{' '}
              <span style={{ color: 'var(--cyan)' }}>init:</span> {btech.institution} — BTech CSE ({btech.period})
            </div>
            <div>
              <span style={{ color: 'var(--green)' }}>[ 0.0480 ]</span>{' '}
              <span style={{ color: 'var(--cyan)' }}>prod:</span> Broadridge Financial — Associate SWE (2.5 yrs)
            </div>
            <div>
              <span style={{ color: 'var(--green)' }}>[ 0.1120 ]</span>{' '}
              <span style={{ color: 'var(--cyan)' }}>grad:</span> Stony Brook University — MS CS (Aug 2025 – Jan 2027)
            </div>
            <div>
              <span style={{ color: 'var(--green)' }}>[ 0.1840 ]</span>{' '}
              <span style={{ color: 'var(--amber)' }}>intern:</span> Amazon Payments — SDE Intern (Summer 2026)
            </div>
            <div>
              <span style={{ color: 'var(--green)' }}>[ 0.2190 ]</span>{' '}
              <span style={{ color: 'var(--green)' }}>cert:</span> {PROFILE.certification}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
