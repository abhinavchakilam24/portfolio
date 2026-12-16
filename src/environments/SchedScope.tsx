import { useMemo, useState } from 'react';
import { Code2, ExternalLink, ShieldAlert, ShieldCheck } from 'lucide-react';
import { PROJECTS } from '../data/portfolio';
import { SOURCE_EXCERPTS } from '../data/sourceExcerpts';
import { SourceModalData } from '../shell/SourceModal';
import { BwbMode, simulateBwbTimeline } from '../simulations/bwb';

interface SchedScopeProps {
  onInspectSource: (snippet: SourceModalData) => void;
}

const BWB_MODES: Array<{ id: BwbMode; label: string; note: string }> = [
  { id: 'fair-only', label: 'fair-only', note: 'Virtual-runtime baseline. No wakeup interrupts.' },
  {
    id: 'bounded-override',
    label: 'bounded-override',
    note: 'Main policy: boosts from shared 20 ms / 100 ms budget only when overriding fair order.',
  },
  { id: 'bounded', label: 'bounded', note: 'Charges every wakeup boost against the shared budget.' },
  { id: 'uncapped', label: 'uncapped', note: 'Control: preempts without budget cap (risks starving batch).' },
];

export function SchedScope({ onInspectSource }: SchedScopeProps) {
  const [mode, setMode] = useState<BwbMode>('bounded-override');
  const [workers, setWorkers] = useState(3);
  const [budgetMs, setBudgetMs] = useState(20);

  // SecArch conceptual archival probe state (3-node configuration)
  const [corruptedNodes, setCorruptedNodes] = useState<number[]>([]);
  const [hashRotated, setHashRotated] = useState(false);

  const trace = useMemo(
    () =>
      simulateBwbTimeline({
        mode,
        backgroundWorkers: workers,
        wakeupBurstMs: 2,
        budgetMs,
      }),
    [mode, workers, budgetMs],
  );

  const bwbRepo = PROJECTS.find((p) => p.id === 'bwb')?.repoUrl;
  const activeModeMeta = BWB_MODES.find((m) => m.id === mode)!;

  const openPolicyCode = () => {
    const snippet = SOURCE_EXCERPTS['bwb-policy'];
    if (!snippet) return;
    onInspectSource({
      title: snippet.repoName,
      filePath: snippet.file,
      language: snippet.language,
      caption: snippet.caption,
      code: snippet.code,
      repoUrl: snippet.repoUrl,
    });
  };

  const healthyNodes = 3 - corruptedNodes.length;
  const secarchAvailable = healthyNodes >= 2;

  const toggleArchiveNode = (nodeId: number) => {
    setCorruptedNodes((prev) =>
      prev.includes(nodeId) ? prev.filter((id) => id !== nodeId) : [...prev, nodeId],
    );
  };

  return (
    <div className="lab-split">
      {/* Left: Bounded Wakeup Boosting */}
      <div
        style={{
          background: 'var(--bg-recessed)',
          border: '1px solid var(--rule-hairline)',
          borderRadius: 'var(--radius-md)',
          padding: 16,
          display: 'flex',
          flexDirection: 'column',
          gap: 14,
        }}
      >
        <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', gap: 10 }}>
          <div>
            <h2 style={{ fontSize: '1.25rem' }}>Bounded Wakeup Boosting (sched_ext)</h2>
            <p style={{ fontSize: '0.86rem', color: 'var(--ink-muted)', marginTop: 3 }}>
              Interactive policy model of <code translate="no">include/bwb_policy.h</code> over a 100 ms epoch (4 ms slice).
            </p>
          </div>
          <div style={{ display: 'flex', gap: 8 }}>
            <button type="button" className="sys-btn" onClick={openPolicyCode}>
              <Code2 size={13} aria-hidden="true" />
              <span>C Policy</span>
            </button>
            {bwbRepo && (
              <a
                href={bwbRepo}
                target="_blank"
                rel="noopener noreferrer"
                className="sys-btn sys-btn--primary"
              >
                <span>Repo</span>
                <ExternalLink size={13} aria-hidden="true" />
              </a>
            )}
          </div>
        </div>

        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }} role="group" aria-label="Scheduler policy mode">
          {BWB_MODES.map((m) => (
            <button
              key={m.id}
              type="button"
              className="sys-btn"
              aria-pressed={mode === m.id}
              style={{
                minHeight: 30,
                padding: '3px 10px',
                fontSize: '0.75rem',
                borderColor: mode === m.id ? 'var(--signal-cyan)' : undefined,
                color: mode === m.id ? 'var(--signal-cyan)' : undefined,
              }}
              onClick={() => setMode(m.id)}
            >
              {m.label}
            </button>
          ))}
        </div>

        <p style={{ fontSize: '0.84rem', color: 'var(--ink-secondary)' }}>{activeModeMeta.note}</p>

        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 18 }}>
          <label className="mono" style={{ fontSize: '0.78rem', display: 'flex', alignItems: 'center', gap: 8 }}>
            <span>CPU-bound corunners: {workers}</span>
            <input
              type="range"
              min={1}
              max={4}
              value={workers}
              onChange={(e) => setWorkers(Number(e.target.value))}
            />
          </label>

          <label className="mono" style={{ fontSize: '0.78rem', display: 'flex', alignItems: 'center', gap: 8 }}>
            <span>Boost budget: {budgetMs} ms</span>
            <input
              type="range"
              min={4}
              max={30}
              step={2}
              value={budgetMs}
              onChange={(e) => setBudgetMs(Number(e.target.value))}
            />
          </label>
        </div>

        {/* 100ms Execution Waveform */}
        <div>
          <div
            className="mono"
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              fontSize: '0.72rem',
              color: 'var(--ink-muted)',
              marginBottom: 6,
            }}
          >
            <span>0 ms — Single-CPU Dispatch Timeline (4 wakeups @ 10, 35, 60, 85 ms)</span>
            <span>100 ms</span>
          </div>
          <div className="timeline-track" role="img" aria-label="Simulated 100 ms CPU scheduler timeline">
            {trace.slices.map((slice) => {
              const widthPct = ((slice.endMs - slice.startMs) / 100) * 100;
              const cls =
                slice.kind === 'interactive'
                  ? slice.episode === 'BOOST'
                    ? 'timeline-slice timeline-slice--boost'
                    : 'timeline-slice timeline-slice--interactive-fair'
                  : 'timeline-slice timeline-slice--bg';
              return (
                <div
                  key={slice.id}
                  className={cls}
                  style={{ width: `${widthPct}%` }}
                  title={`${slice.task} (${slice.episode}) ${slice.startMs}–${slice.endMs} ms · credit=${slice.creditRemainingMs} ms`}
                >
                  {widthPct >= 5 ? (slice.kind === 'interactive' ? 'wake' : slice.task) : ''}
                </div>
              );
            })}
          </div>
        </div>

        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(145px, 1fr))',
            gap: 10,
          }}
        >
          <div className="metric-cell" style={{ background: 'var(--bg-panel)' }}>
            <div className="metric-cell__label">Simulated p95 Wait</div>
            <div className="metric-cell__val tabular" style={{ color: 'var(--signal-emerald)' }}>
              {trace.p95WakeToRunMs} ms
            </div>
          </div>
          <div className="metric-cell" style={{ background: 'var(--bg-panel)' }}>
            <div className="metric-cell__label">Background CPU Share</div>
            <div className="metric-cell__val tabular">{trace.backgroundThroughputPct}%</div>
          </div>
          <div className="metric-cell" style={{ background: 'var(--bg-panel)' }}>
            <div className="metric-cell__label">Budget Consumed</div>
            <div className="metric-cell__val tabular">
              {trace.budgetConsumedMs} / {budgetMs} ms
            </div>
          </div>
        </div>
      </div>

      {/* Right: SecArch Integrity Conceptual Archival Probe */}
      <aside
        style={{
          background: 'var(--bg-recessed)',
          border: '1px solid var(--rule-hairline)',
          borderRadius: 'var(--radius-md)',
          padding: 16,
          display: 'flex',
          flexDirection: 'column',
          gap: 12,
        }}
        aria-label="SecArch Integrity archival overview"
      >
        <div>
          <span
            className="mono"
            style={{
              fontSize: '0.7rem',
              color: 'var(--signal-amber)',
              padding: '2px 7px',
              borderRadius: 4,
              border: '1px solid rgba(245, 158, 11, 0.38)',
              background: 'var(--signal-amber-soft)',
            }}
          >
            Conceptual Illustration · Private Lab Repo
          </span>
          <h3 style={{ fontSize: '1.1rem', marginTop: 8 }}>SecArch Integrity (Sunduq)</h3>
          <p style={{ fontSize: '0.84rem', color: 'var(--ink-muted)', marginTop: 4 }}>
            Collaborative research with Stony Brook File Systems &amp; Storage Lab (Advisor: Prof. Erez Zadok) on long-lived archival storage across untrusted nodes.
          </p>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          {[1, 2, 3].map((nodeId) => {
            const corrupted = corruptedNodes.includes(nodeId);
            return (
              <button
                key={nodeId}
                type="button"
                className={`node-btn${corrupted ? ' node-btn--down' : ' node-btn--leader'}`}
                onClick={() => toggleArchiveNode(nodeId)}
              >
                <span>Storage Node {nodeId}</span>
                <span style={{ color: corrupted ? 'var(--signal-coral)' : 'var(--signal-emerald)' }}>
                  {corrupted ? 'CORRUPT SHARE' : hashRotated ? 'VERIFIED (HASH v2)' : 'VERIFIED (HASH v1)'}
                </span>
              </button>
            );
          })}
        </div>

        <button
          type="button"
          className="sys-btn"
          onClick={() => setHashRotated((v) => !v)}
        >
          {hashRotated ? 'Reset Hash Algorithm (v1)' : 'Simulate Hash Rotation (v1 → v2)'}
        </button>

        <div
          className="outcome-banner"
          style={{ marginTop: 0 }}
          data-outcome={secarchAvailable ? 'COMMITTED' : 'STALLED_NO_QUORUM'}
          aria-live="polite"
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            {secarchAvailable ? (
              <ShieldCheck size={16} color="#34D399" aria-hidden="true" />
            ) : (
              <ShieldAlert size={16} color="#FB7185" aria-hidden="true" />
            )}
            <strong className="mono" style={{ fontSize: '0.8rem' }}>
              {secarchAvailable
                ? `Archive Recoverable (${healthyNodes}/3 intact shares)`
                : `Availability Lost (${healthyNodes}/3 intact shares)`}
            </strong>
          </div>
          <p style={{ fontSize: '0.8rem', color: 'var(--ink-secondary)' }}>
            {hashRotated
              ? 'Conceptual view: decoupling archival payload blocks from integrity metadata avoids rewriting full blocks during hash algorithm rotation.'
              : 'Toggle a node above to observe integrity-check detection and 2-of-3 erasure-coded availability.'}
          </p>
        </div>
      </aside>
    </div>
  );
}
