import { Download, ExternalLink, Printer } from 'lucide-react';
import { resolveAppPath } from '../core/routes';
import { EDUCATION, EXPERIENCE, PROFILE, PROJECTS } from '../data/portfolio';

interface PlainSpecViewProps {
  onExitPlainSpec: () => void;
}

export function PlainSpecView({ onExitPlainSpec }: PlainSpecViewProps) {
  return (
    <div className="plain-spec-wrap">
      <article className="plain-spec" aria-label="Plain Spec Mode">
        <header className="plain-spec__header">
          <div>
            <h1 style={{ fontSize: 'clamp(1.6rem, 3vw, 2.2rem)' }}>{PROFILE.name}</h1>
            <p style={{ color: 'var(--cyan)', marginTop: 4 }}>{PROFILE.headline}</p>
            <p style={{ color: 'var(--ink-muted)', marginTop: 8, fontSize: 13 }}>
              {PROFILE.location} ·{' '}
              <a href={`mailto:${PROFILE.email}`} style={{ textDecoration: 'underline' }}>
                {PROFILE.email}
              </a>{' '}
              ·{' '}
              <a
                href={PROFILE.githubUrl}
                target="_blank"
                rel="noopener noreferrer"
                style={{ textDecoration: 'underline' }}
              >
                GitHub
              </a>{' '}
              ·{' '}
              <a
                href={PROFILE.linkedinUrl}
                target="_blank"
                rel="noopener noreferrer"
                style={{ textDecoration: 'underline' }}
              >
                LinkedIn
              </a>
            </p>
          </div>

          <div className="no-print" style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
            <a
              href={resolveAppPath(PROFILE.resumeUrl)}
              target="_blank"
              rel="noopener noreferrer"
              className="neo-btn neo-btn--amber"
            >
              <Download size={14} aria-hidden="true" />
              <span>Original Résumé PDF</span>
            </a>
            <button type="button" className="neo-btn neo-btn--dark" onClick={() => window.print()}>
              <Printer size={14} aria-hidden="true" />
              <span>Print / Save PDF</span>
            </button>
            <button type="button" className="neo-btn neo-btn--cyan" onClick={onExitPlainSpec}>
              Return to Interactive Console
            </button>
          </div>
        </header>

      <section className="plain-spec__section">
        <h2 style={{ fontSize: '1.15rem' }}>Summary</h2>
        <p style={{ color: 'var(--ink-secondary)' }}>
          {PROFILE.pitch} {PROFILE.subpitch}
        </p>
      </section>

      <section className="plain-spec__section">
        <h2 style={{ fontSize: '1.15rem' }}>Work Experience</h2>
        {EXPERIENCE.map((exp) => (
          <div
            key={exp.id}
            style={{
              paddingTop: 10,
              borderTop: '1px solid var(--rule-hairline)',
              display: 'flex',
              flexDirection: 'column',
              gap: 8,
            }}
          >
            <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', gap: 8 }}>
              <strong>
                {exp.company} — {exp.role} ({exp.team})
              </strong>
              <span className="mono" style={{ fontSize: '0.82rem', color: 'var(--ink-muted)' }}>
                {exp.period} · {exp.location}
              </span>
            </div>
            <ul className="plain-spec__list">
              {exp.highlights.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </div>
        ))}
      </section>

      <section className="plain-spec__section">
        <h2 style={{ fontSize: '1.15rem' }}>Systems Projects</h2>
        {PROJECTS.map((proj) => (
          <div
            key={proj.id}
            style={{
              paddingTop: 10,
              borderTop: '1px solid var(--rule-hairline)',
              display: 'flex',
              flexDirection: 'column',
              gap: 6,
            }}
          >
            <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', gap: 8 }}>
              <strong>{proj.title}</strong>
              {proj.repoUrl && (
                <a
                  href={proj.repoUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mono"
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: 4,
                    fontSize: '0.8rem',
                    color: 'var(--signal-cyan)',
                  }}
                >
                  <span>Source</span>
                  <ExternalLink size={12} aria-hidden="true" />
                </a>
              )}
            </div>
            <p style={{ color: 'var(--ink-secondary)', fontSize: '0.92rem' }}>{proj.summary}</p>
            <span className="mono" style={{ fontSize: '0.76rem', color: 'var(--ink-muted)' }}>
              {proj.stack.join(' · ')} — {proj.statusNote}
            </span>
          </div>
        ))}
      </section>

      <section className="plain-spec__section">
        <h2 style={{ fontSize: '1.15rem' }}>Education &amp; Certification</h2>
        {EDUCATION.map((ed) => (
          <div
            key={ed.institution}
            style={{
              paddingTop: 8,
              borderTop: '1px solid var(--rule-hairline)',
              display: 'flex',
              flexDirection: 'column',
              gap: 4,
            }}
          >
            <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', gap: 8 }}>
              <strong>
                {ed.institution} — {ed.degree}
              </strong>
              <span className="mono" style={{ fontSize: '0.82rem', color: 'var(--ink-muted)' }}>
                {ed.period} · {ed.location}
              </span>
            </div>
            <p style={{ color: 'var(--ink-muted)', fontSize: '0.88rem' }}>
              Coursework: {ed.coursework.join(', ')}
            </p>
          </div>
        ))}
        <p style={{ color: 'var(--green)', fontSize: 13 }}>
          Certification: {PROFILE.certification}
        </p>
      </section>
      </article>
    </div>
  );
}
