import { useMemo, useState } from 'react';
import { Code2, ExternalLink } from 'lucide-react';
import { PROJECTS, PROOF_REPOS } from '../data/portfolio';
import { SOURCE_EXCERPTS } from '../data/sourceExcerpts';
import { SourceModalData } from '../shell/SourceModal';
import { BwbMode, simulateBwbTimeline } from '../simulations/bwb';

interface KernelWorldProps {
  onInspectSource: (snippet: SourceModalData) => void;
  onInteract: () => void;
}

const MODES: BwbMode[] = ['fair-only', 'bounded-override', 'bounded', 'uncapped'];

export function KernelWorld({ onInspectSource, onInteract }: KernelWorldProps) {
  const [mode, setMode] = useState<BwbMode>('bounded-override');
  const [workers, setWorkers] = useState(3);
  const [corrupt, setCorrupt] = useState<number[]>([]);

  const trace = useMemo(
    () => simulateBwbTimeline({ mode, backgroundWorkers: workers, wakeupBurstMs: 2, budgetMs: 20 }),
    [mode, workers],
  );

  const bwbRepo = PROJECTS.find((p) => p.id === 'bwb')?.repoUrl;
  const healthyCount = 3 - corrupt.length;
  const recoverable = healthyCount >= 2;

  const openPolicy = () => {
    const s = SOURCE_EXCERPTS['bwb-policy'];
    if (!s) return;
    onInspectSource({
      title: s.repoName,
      filePath: s.file,
      language: s.language,
      caption: s.caption,
      code: s.code,
      repoUrl: s.repoUrl,
    });
  };

  return (
    <div className="kr-world">
      <div className="kr-inner">
        <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'flex-end', gap: 12 }}>
          <div>
            <h2 className="kr-title">KERNEL &amp; VAULT.</h2>
            <p style={{ color: '#8b949e', fontSize: 13, marginTop: 6 }}>
              linux sched_ext bounded wakeup boosting (c/ebpf) + secarch conceptual storage probe.
            </p>
          </div>
          <div style={{ display: 'flex', gap: 8 }}>
            <button type="button" className="neo-btn neo-btn--dark" onClick={openPolicy}>
              <Code2 size={13} aria-hidden="true" />
              <span>bwb_policy.h</span>
            </button>
            {bwbRepo && (
              <a href={bwbRepo} target="_blank" rel="noopener noreferrer" className="neo-btn neo-btn--green">
                <span>repo</span>
                <ExternalLink size={13} aria-hidden="true" />
              </a>
            )}
          </div>
        </div>

        <div className="kr-grid">
          <div className="kr-box">
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }} role="group" aria-label="Scheduler policy">
              {MODES.map((m) => (
                <button
                  key={m}
                  type="button"
                  className={`neo-btn ${mode === m ? 'neo-btn--green' : 'neo-btn--dark'}`}
                  aria-pressed={mode === m}
                  style={{ padding: '4px 10px', fontSize: 11.5 }}
                  onClick={() => {
                    onInteract();
                    setMode(m);
                  }}
                >
                  {m}
                </button>
              ))}
            </div>

            <label style={{ fontSize: 12, color: '#8b949e', display: 'flex', alignItems: 'center', gap: 10 }}>
              <span>cpu-bound corunners: {workers}</span>
              <input
                type="range"
                min={1}
                max={4}
                value={workers}
                onChange={(e) => {
                  onInteract();
                  setWorkers(Number(e.target.value));
                }}
              />
            </label>

            <div className="kr-timeline" role="img" aria-label="100 ms CPU dispatch waveform">
              {trace.slices.map((s) => {
                const w = ((s.endMs - s.startMs) / 100) * 100;
                const bg =
                  s.kind === 'interactive'
                    ? s.episode === 'BOOST'
                      ? 'var(--green)'
                      : 'var(--cyan)'
                    : '#1f2630';
                const fg = s.kind === 'interactive' ? '#041209' : '#8b949e';
                return (
                  <div
                    key={s.id}
                    className="kr-slice"
                    style={{ width: `${w}%`, background: bg, color: fg, fontWeight: s.kind === 'interactive' ? 800 : 400 }}
                  >
                    {w >= 5 ? (s.kind === 'interactive' ? 'wake' : s.task) : ''}
                  </div>
                );
              })}
            </div>

            <div style={{ display: 'flex', gap: 28, flexWrap: 'wrap' }}>
              <div>
                <div className="tabular" style={{ fontSize: 30, fontWeight: 800, color: 'var(--green)', lineHeight: 1 }}>
                  {trace.p95WakeToRunMs} ms
                </div>
                <div style={{ fontSize: 11, color: '#8b949e', marginTop: 4 }}>simulated p95 wake wait</div>
              </div>
              <div>
                <div className="tabular" style={{ fontSize: 30, fontWeight: 800, color: 'var(--ink)', lineHeight: 1 }}>
                  {trace.backgroundThroughputPct}%
                </div>
                <div style={{ fontSize: 11, color: '#8b949e', marginTop: 4 }}>background cpu share</div>
              </div>
              <div>
                <div className="tabular" style={{ fontSize: 30, fontWeight: 800, color: 'var(--amber)', lineHeight: 1 }}>
                  {trace.budgetConsumedMs} ms
                </div>
                <div style={{ fontSize: 11, color: '#8b949e', marginTop: 4 }}>boost budget / 100 ms</div>
              </div>
            </div>
          </div>

          <aside className="kr-box" aria-label="SecArch Integrity conceptual probe">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <strong style={{ color: 'var(--amber)', fontSize: 12 }}>SECARCH · SUNDUQ (CONCEPTUAL)</strong>
              <span style={{ fontSize: 10.5, color: '#8b949e' }}>SBU FSL</span>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              {[1, 2, 3].map((id) => {
                const isBad = corrupt.includes(id);
                return (
                  <button
                    key={id}
                    type="button"
                    className={`neo-btn ${isBad ? 'neo-btn--dark' : 'neo-btn--cyan'}`}
                    style={{
                      justifyContent: 'space-between',
                      borderColor: isBad ? 'var(--coral)' : '#000',
                      color: isBad ? 'var(--coral)' : '#0b0b0c',
                    }}
                    onClick={() => {
                      onInteract();
                      setCorrupt((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
                    }}
                  >
                    <span>Storage Node {id}</span>
                    <span>{isBad ? 'CORRUPT' : 'INTACT'}</span>
                  </button>
                );
              })}
            </div>

            <div
              aria-live="polite"
              style={{
                padding: '8px 10px',
                border: `2px solid ${recoverable ? 'var(--green)' : 'var(--coral)'}`,
                fontSize: 12,
                color: recoverable ? 'var(--green)' : 'var(--coral)',
              }}
            >
              {recoverable
                ? `archive recoverable (${healthyCount}/3 shares)`
                : `availability lost (${healthyCount}/3 shares)`}
            </div>

            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', fontSize: 11 }}>
              <a
                href="https://www.fsl.cs.sunysb.edu/"
                target="_blank"
                rel="noopener noreferrer"
                style={{ color: 'var(--cyan)' }}
              >
                fsl.cs.sunysb.edu ↗
              </a>
              <a
                href="https://www.filesystems.org/secarch"
                target="_blank"
                rel="noopener noreferrer"
                style={{ color: 'var(--cyan)' }}
              >
                filesystems.org/secarch ↗
              </a>
            </div>
          </aside>
        </div>

        {/* GitHub Proof-of-Work Index */}
        <div className="pow-strip" aria-label="GitHub Proof of Work">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8, marginBottom: 10 }}>
            <strong style={{ fontSize: 12, color: 'var(--cyan)' }}>
              GITHUB :: PROOF OF WORK
            </strong>
            <span style={{ fontSize: 11, color: '#8b949e' }}>verified public repositories</span>
          </div>
          <div className="pow-grid">
            {PROOF_REPOS.map((repo) => (
              <div key={repo.id} className="pow-item">
                <div style={{ display: 'flex', justifyContent: 'space-between', gap: 8, alignItems: 'baseline' }}>
                  <a
                    href={repo.repoUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    style={{ color: 'var(--ink)', fontWeight: 700, fontSize: 12.5, wordBreak: 'break-word' }}
                  >
                    {repo.name} ↗
                  </a>
                  <span style={{ fontSize: 10.5, color: 'var(--green)', whiteSpace: 'nowrap' }}>
                    {repo.language}
                  </span>
                </div>
                <div style={{ fontSize: 11.5, color: '#8b949e', marginTop: 4 }}>{repo.summary}</div>
                {repo.keyFiles.length > 0 && (
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginTop: 8 }}>
                    {repo.keyFiles.map((kf) => (
                      <a
                        key={kf.label}
                        href={kf.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="term-chip"
                      >
                        {kf.label}
                      </a>
                    ))}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
