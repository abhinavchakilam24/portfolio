import { EXPERIENCE } from '../data/portfolio';

export function ProdLedger() {
  return (
    <div>
      <h2 style={{ fontSize: 'clamp(1.25rem, 2.4vw, 1.6rem)' }}>
        Production Engineering Ledger
      </h2>
      <p style={{ color: 'var(--ink-muted)', fontSize: '0.9rem', marginTop: 4 }}>
        Delivering low-latency serving paths, event-driven financial pipelines, and automated verification in production.
      </p>

      <div className="ledger-list" style={{ marginTop: 18 }}>
        {EXPERIENCE.map((exp) => (
          <article key={exp.id} className="ledger-entry">
            <div
              style={{
                display: 'flex',
                flexWrap: 'wrap',
                justifyContent: 'space-between',
                alignItems: 'baseline',
                gap: 8,
              }}
            >
              <div>
                <h3 style={{ fontSize: '1.12rem', color: 'var(--ink-primary)' }}>
                  {exp.company} — {exp.role}
                </h3>
                <div className="mono" style={{ fontSize: '0.78rem', color: 'var(--signal-cyan)', marginTop: 2 }}>
                  {exp.team}
                </div>
              </div>
              <div className="mono" style={{ fontSize: '0.78rem', color: 'var(--ink-muted)' }}>
                {exp.period} · {exp.location}
              </div>
            </div>

            <p style={{ fontSize: '0.92rem', color: 'var(--ink-secondary)' }}>{exp.summary}</p>

            {/* Architecture Flow Schematic */}
            <div className="flow-strip" aria-label={`${exp.company} system flow`}>
              {exp.architectureFlow.map((step, idx) => (
                <div key={step} style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}>
                  <span className="flow-node">{step}</span>
                  {idx < exp.architectureFlow.length - 1 && (
                    <span className="mono" style={{ color: 'var(--ink-dim)' }} aria-hidden="true">
                      →
                    </span>
                  )}
                </div>
              ))}
            </div>

            <ul className="plain-spec__list" style={{ fontSize: '0.88rem' }}>
              {exp.highlights.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>

            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
              {exp.tags.map((tag) => (
                <span
                  key={tag}
                  className="mono"
                  translate="no"
                  style={{
                    fontSize: '0.72rem',
                    padding: '2px 8px',
                    borderRadius: 4,
                    border: '1px solid var(--rule-hairline)',
                    color: 'var(--ink-muted)',
                  }}
                >
                  {tag}
                </span>
              ))}
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}
