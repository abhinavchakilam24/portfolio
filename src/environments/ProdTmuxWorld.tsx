import { useState } from 'react';
import { EXPERIENCE } from '../data/portfolio';

export function ProdTmuxWorld() {
  const [tab, setTab] = useState<Record<string, 'flow' | 'impact'>>({});

  const toggleTab = (id: string) =>
    setTab((prev) => ({ ...prev, [id]: prev[id] === 'impact' ? 'flow' : 'impact' }));

  return (
    <div className="tmux-world">
      <div className="tmux-inner">
        <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'flex-end', gap: 12 }}>
          <div>
            <h2 className="tmux-title">PROD_CLUSTER.TTY</h2>
            <p style={{ color: '#8b949e', fontSize: 12.5, marginTop: 4 }}>
              production telemetry across amazon payments and broadridge. click a pane to toggle trace/impact.
            </p>
          </div>
        </div>

        <div className="tmux-grid">
          {EXPERIENCE.map((exp, idx) => {
            const view = tab[exp.id] ?? 'flow';
            const isAmazon = exp.id === 'amazon';
            const accent = isAmazon ? 'var(--amber)' : 'var(--mint)';
            const compactBullets = isAmazon
              ? [
                  'SageMaker + DynamoDB near-real-time risk scoring serving path.',
                  'Redshift SQL analysis across payment failure datasets.',
                  'Argo: LLM-agnostic agent skills & execution guardrails.',
                ]
              : [
                  'Java + Kafka event pipeline: 1M daily events (5h → <7m refresh).',
                  '40 TB AWS S3 migration with CloudWatch/CloudTrail (−40% cost).',
                  '500K/day reconciliation pipeline + 150+ Playwright tests.',
                ];

            return (
              <div key={exp.id} className="tmux-pane">
                <div className="tmux-bar" style={{ borderColor: accent }}>
                  <span style={{ color: accent, fontWeight: 800 }}>
                    [{idx}:{exp.company.toLowerCase()}]
                  </span>
                  <span style={{ color: '#8b949e' }}>{exp.period}</span>
                </div>

                <button
                  type="button"
                  className="tmux-body"
                  aria-pressed={view === 'impact'}
                  onClick={() => toggleTab(exp.id)}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', width: '100%', fontSize: 12 }}>
                    <strong style={{ color: 'var(--ink)' }}>{exp.role}</strong>
                    <span style={{ color: accent }}>{exp.team}</span>
                  </div>

                  {view === 'flow' ? (
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, alignItems: 'center', marginTop: 10 }}>
                      {exp.architectureFlow.map((node, i) => (
                        <span key={node} style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                          <span className="tmux-chip" style={{ borderColor: accent }}>
                            {node}
                          </span>
                          {i < exp.architectureFlow.length - 1 && (
                            <span style={{ color: '#627084' }} aria-hidden="true">
                              →
                            </span>
                          )}
                        </span>
                      ))}
                    </div>
                  ) : (
                    <ul style={{ margin: '8px 0 0', paddingLeft: 16, fontSize: 12, color: 'var(--ink-soft)', lineHeight: 1.55 }}>
                      {compactBullets.map((b) => (
                        <li key={b}>{b}</li>
                      ))}
                    </ul>
                  )}

                  <div style={{ marginTop: 12, display: 'flex', justifyContent: 'space-between', width: '100%', fontSize: 11, color: '#8b949e' }}>
                    <span>{exp.tags.join(' · ')}</span>
                    <span style={{ color: accent }}>[{view === 'flow' ? 'show impact' : 'show flow'}]</span>
                  </div>
                </button>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
