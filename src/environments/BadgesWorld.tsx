import { useState } from 'react';
import { EXPERIENCE } from '../data/portfolio';

export function BadgesWorld() {
  const [flipped, setFlipped] = useState<Record<string, boolean>>({});

  const toggle = (id: string) => setFlipped((prev) => ({ ...prev, [id]: !prev[id] }));

  return (
    <div className="bd-world">
      <div className="bd-inner">
        <h2 className="bd-title">BUILT IN PROD.</h2>
        <p style={{ fontSize: 13, color: '#454137', marginTop: 6 }}>
          not just prototypes — production payments &amp; fintech pipelines. (click a badge to flip)
        </p>

        <div className="bd-row">
          {EXPERIENCE.map((exp, idx) => {
            const isFlipped = Boolean(flipped[exp.id]);
            const isAmazon = exp.id === 'amazon';
            const cardBg = isAmazon ? '#ffb000' : '#38ffb0';
            const compactBullets = isAmazon
              ? [
                  'SageMaker + DynamoDB low-latency risk scoring.',
                  'Redshift SQL payment failure pattern analysis.',
                  'Argo: LLM-agnostic agent skills & guardrails.',
                ]
              : [
                  'Java + Kafka: 1M daily events (5h → <7m refresh).',
                  '40 TB AWS S3 migration (−40% infra cost).',
                  '500K/day reconciliation + 150+ Playwright tests.',
                ];

            return (
              <div key={exp.id} className="bd-hang">
                <div className="bd-strap" aria-hidden="true" />
                <div className="bd-clip" aria-hidden="true" />
                <button
                  type="button"
                  className="bd-card"
                  aria-pressed={isFlipped}
                  style={{
                    background: isFlipped ? '#16140f' : cardBg,
                    color: isFlipped ? '#f2ecdf' : '#16140f',
                    transform: idx === 0 ? 'rotate(-1deg)' : 'rotate(1deg)',
                  }}
                  onClick={() => toggle(exp.id)}
                >
                  {!isFlipped ? (
                    <>
                      <div style={{ display: 'flex', justifyContent: 'space-between', width: '100%', fontSize: 11, fontWeight: 800 }}>
                        <span>{exp.team.toUpperCase()}</span>
                        <span>{exp.period}</span>
                      </div>
                      <div>
                        <div style={{ fontFamily: 'var(--display)', fontSize: 30, lineHeight: 1 }}>
                          {exp.company}
                        </div>
                        <div style={{ fontSize: 13.5, fontWeight: 700, marginTop: 6 }}>{exp.role}</div>
                      </div>
                      <div style={{ fontSize: 12, fontWeight: 700 }}>
                        {exp.architectureFlow.join(' → ')}
                      </div>
                      <div style={{ fontSize: 11, opacity: 0.78 }}>↻ click to inspect impact</div>
                    </>
                  ) : (
                    <>
                      <div style={{ fontSize: 11, fontWeight: 800, color: cardBg }}>
                        {exp.company.toUpperCase()} · {exp.location.toUpperCase()}
                      </div>
                      <ul style={{ margin: 0, paddingLeft: 16, fontSize: 12.5, lineHeight: 1.55 }}>
                        {compactBullets.map((b) => (
                          <li key={b}>{b}</li>
                        ))}
                      </ul>
                      <div style={{ fontSize: 11, color: '#8c8574' }}>↻ click to flip back</div>
                    </>
                  )}
                </button>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
