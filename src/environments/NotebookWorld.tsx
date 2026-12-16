import { useState } from 'react';
import { EDUCATION, PROFILE } from '../data/portfolio';

export function NotebookWorld() {
  const [flipped, setFlipped] = useState(false);
  const ms = EDUCATION[0]!;
  const btech = EDUCATION[1]!;

  return (
    <div className="nb-world">
      <div className="nb-sheet">
        <div
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            justifyContent: 'space-between',
            alignItems: 'flex-start',
            gap: 12,
            marginBottom: 22,
          }}
        >
          <div>
            <h2
              style={{
                fontFamily: 'var(--hand)',
                fontSize: 'clamp(34px, 4.5vw, 54px)',
                lineHeight: 0.95,
                color: '#1d3f9c',
              }}
            >
              education &amp; credentials.
            </h2>
            <p style={{ fontSize: 12.5, color: '#425b99', marginTop: 4 }}>
              where the foundations came from. (click the id card to flip it)
            </p>
          </div>

          <span className="nb-stamp">AWS SAA · CERTIFIED</span>
        </div>

        <div className="nb-grid">
          {/* Flippable SBU Student ID */}
          <button
            type="button"
            className="nb-idcard"
            aria-pressed={flipped}
            onClick={() => setFlipped((v) => !v)}
          >
            {!flipped ? (
              <>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', width: '100%' }}>
                  <span style={{ fontWeight: 800, fontSize: 12, color: '#990000' }}>
                    STONY BROOK · MS CS
                  </span>
                  <span style={{ fontSize: 11, color: '#6b6557' }}>2025 – 2027</span>
                </div>
                <div>
                  <div style={{ fontSize: 22, fontWeight: 800 }}>{PROFILE.name}</div>
                  <div style={{ fontSize: 12.5, color: '#4a453b', marginTop: 4 }}>{ms.degree}</div>
                </div>
                <div style={{ fontSize: 11, color: '#990000', fontWeight: 700 }}>
                  ↻ click to flip for coursework
                </div>
              </>
            ) : (
              <>
                <div style={{ fontWeight: 800, fontSize: 12, color: '#1d3f9c' }}>
                  GRADUATE COURSEWORK
                </div>
                <ul style={{ margin: 0, paddingLeft: 18, fontSize: 13, lineHeight: 1.6 }}>
                  {ms.coursework.map((c) => (
                    <li key={c}>{c}</li>
                  ))}
                </ul>
                <div style={{ fontSize: 11, color: '#6b6557' }}>↻ click to flip back</div>
              </>
            )}
          </button>

          {/* Taped sticky cards + short timeline */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(210px, 1fr))', gap: 14 }}>
              <div className="nb-note">
                <div style={{ fontWeight: 800, fontSize: 12 }}>MS CS · STONY BROOK</div>
                <div style={{ fontFamily: 'var(--hand)', fontSize: 22, marginTop: 4 }}>
                  Jan 2027 · Systems Track
                </div>
              </div>
              <div className="nb-note" style={{ transform: 'rotate(-1.2deg)', background: '#d9f9e6' }}>
                <div style={{ fontWeight: 800, fontSize: 12 }}>BTECH CSE · GRIET</div>
                <div style={{ fontFamily: 'var(--hand)', fontSize: 22, marginTop: 4 }}>
                  {btech.period}
                </div>
              </div>
            </div>

            <div
              style={{
                display: 'flex',
                flexWrap: 'wrap',
                gap: 8,
                alignItems: 'center',
                fontSize: 12,
                fontWeight: 700,
                paddingTop: 6,
              }}
            >
              <span>2019 griet</span>
              <span>→</span>
              <span>2023 broadridge</span>
              <span>→</span>
              <span>2025 sbu ms</span>
              <span>→</span>
              <span>2026 amazon</span>
              <span>→</span>
              <span>2027 grad</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
