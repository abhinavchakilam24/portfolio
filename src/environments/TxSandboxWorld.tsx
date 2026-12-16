import { useEffect, useState } from 'react';
import { Code2, ExternalLink, Play, RotateCcw, SkipForward } from 'lucide-react';
import { audioEngine } from '../core/audio';
import { PBFT_SMALLBANK_METRICS } from '../data/benchmarks';
import { PROOF_REPOS } from '../data/portfolio';
import { SOURCE_EXCERPTS } from '../data/sourceExcerpts';
import { SourceModalData } from '../shell/SourceModal';
import {
  createInitialPbftState,
  PbftFaultScenario,
  PbftState,
  runPbftInspectorCommand,
  stepPbft,
} from '../simulations/pbft';
import {
  createInitialShardLedgerState,
  runShardInspectorCommand,
  ShardLedgerState,
  ShardTxScenario,
  stepShardLedger,
  toggleShardNodeAlive,
} from '../simulations/shardLedger';
import { TxTopologySvg } from './TxTopologySvg';

interface TxSandboxWorldProps {
  mode: 'shardledger' | 'pbft';
  onModeChange: (mode: 'shardledger' | 'pbft') => void;
  onInspectSource: (snippet: SourceModalData) => void;
  onInteract: () => void;
}

const SHARD_CMDS = ['db', 'log', 'status 1', 'view', 'verify', 'reshard plan'] as const;
const PBFT_CMDS = ['db', 'log', 'status 1', 'view', 'checkpoint'] as const;

export function TxSandboxWorld({
  mode,
  onModeChange,
  onInspectSource,
  onInteract,
}: TxSandboxWorldProps) {
  const [shardScenario, setShardScenario] = useState<ShardTxScenario>('cross_shard');
  const [resharded, setResharded] = useState(false);
  const [shardState, setShardState] = useState<ShardLedgerState>(() =>
    createInitialShardLedgerState('cross_shard', false),
  );
  const [shardCmd, setShardCmd] = useState('db');

  const [pbftScenario, setPbftScenario] = useState<PbftFaultScenario>('healthy');
  const [pbftState, setPbftState] = useState<PbftState>(() => createInitialPbftState('healthy'));
  const [pbftCmd, setPbftCmd] = useState('db');

  const [autoRunning, setAutoRunning] = useState(false);
  const [drawerTab, setDrawerTab] = useState<'none' | 'inspector' | 'bench'>('inspector');

  const resetShard = (nextScenario = shardScenario, nextResharded = resharded) => {
    setAutoRunning(false);
    setShardScenario(nextScenario);
    setResharded(nextResharded);
    setShardState(createInitialShardLedgerState(nextScenario, nextResharded));
  };

  const resetPbft = (nextScenario = pbftScenario) => {
    setAutoRunning(false);
    setPbftScenario(nextScenario);
    setPbftState(createInitialPbftState(nextScenario));
  };

  const handleStep = () => {
    onInteract();
    if (mode === 'shardledger') {
      setShardState((prev) => {
        const next = stepShardLedger(prev);
        if (next.outcome === 'COMMITTED') audioEngine.playTick('commit');
        else if (next.outcome === 'ABORTED_WAL_ROLLBACK' || next.outcome === 'BLOCKED_COORDINATOR_DOWN')
          audioEngine.playTick('fault');
        else audioEngine.playTick('step');
        return next;
      });
    } else {
      setPbftState((prev) => {
        const next = stepPbft(prev);
        if (next.outcome === 'COMMITTED' || next.outcome === 'VIEW_CHANGED_AND_COMMITTED')
          audioEngine.playTick('commit');
        else if (next.outcome === 'STALLED_NO_QUORUM') audioEngine.playTick('fault');
        else audioEngine.playTick('step');
        return next;
      });
    }
  };

  const isTerminalShard =
    shardState.outcome === 'COMMITTED' ||
    shardState.outcome === 'ABORTED_WAL_ROLLBACK' ||
    shardState.outcome === 'BLOCKED_COORDINATOR_DOWN';

  const isTerminalPbft =
    pbftState.outcome === 'COMMITTED' ||
    pbftState.outcome === 'VIEW_CHANGED_AND_COMMITTED' ||
    pbftState.outcome === 'STALLED_NO_QUORUM';

  useEffect(() => {
    if (!autoRunning) return;
    const done = mode === 'shardledger' ? isTerminalShard : isTerminalPbft;
    if (done) {
      setAutoRunning(false);
      return;
    }
    const timer = window.setTimeout(handleStep, 600);
    return () => window.clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [autoRunning, mode, shardState, pbftState]);

  const openJavaSource = (key: string) => {
    const s = SOURCE_EXCERPTS[key];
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

  const inspectorOutput =
    mode === 'shardledger'
      ? runShardInspectorCommand(shardState, shardCmd)
      : runPbftInspectorCommand(pbftState, pbftCmd);

  const outcome = mode === 'shardledger' ? shardState.outcome : pbftState.outcome;
  const outcomeColor =
    outcome === 'COMMITTED' || outcome === 'VIEW_CHANGED_AND_COMMITTED'
      ? 'var(--green)'
      : outcome === 'ABORTED_WAL_ROLLBACK'
        ? 'var(--amber)'
        : outcome === 'BLOCKED_COORDINATOR_DOWN' || outcome === 'STALLED_NO_QUORUM'
          ? 'var(--coral)'
          : 'var(--cyan)';

  const activeRepo = PROOF_REPOS.find((r) => r.id === mode);

  return (
    <div className="tx-world">
      <div className="tx-inner">
        <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'flex-end', gap: 16 }}>
          <div>
            <h2 className="tx-title">
              break my <span style={{ color: 'var(--amber)' }}>distributed</span> system.
            </h2>
            <p style={{ color: 'var(--ink-muted)', fontSize: 13, marginTop: 8 }}>
              deterministic browser simulation of my java/grpc repos. click any node to crash it.
            </p>
            {activeRepo && (
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginTop: 10, alignItems: 'center', fontSize: 11.5 }}>
                <a
                  href={activeRepo.repoUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  style={{ display: 'inline-flex', alignItems: 'center', gap: 5, color: 'var(--cyan)', fontWeight: 700 }}
                >
                  <span>github/{activeRepo.name}</span>
                  <ExternalLink size={12} aria-hidden="true" />
                </a>
                {activeRepo.keyFiles.map((kf) => (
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

          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }} role="group" aria-label="Protocol mode">
            <button
              type="button"
              className={`neo-btn ${mode === 'shardledger' ? 'neo-btn--amber' : 'neo-btn--dark'}`}
              aria-pressed={mode === 'shardledger'}
              onClick={() => {
                setAutoRunning(false);
                onModeChange('shardledger');
              }}
            >
              ShardLedger (Multi-Paxos + 2PC)
            </button>
            <button
              type="button"
              className={`neo-btn ${mode === 'pbft' ? 'neo-btn--amber' : 'neo-btn--dark'}`}
              aria-pressed={mode === 'pbft'}
              onClick={() => {
                setAutoRunning(false);
                onModeChange('pbft');
              }}
            >
              PBFT (7 Replicas)
            </button>
          </div>
        </div>

        <div className="tx-board">
          {/* Scenario + Run Controls */}
          <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', gap: 10, paddingBottom: 12, borderBottom: '1px dashed #2b261d' }}>
            {mode === 'shardledger' ? (
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                <button
                  type="button"
                  className={`neo-btn ${shardScenario === 'cross_shard' ? 'neo-btn--cyan' : 'neo-btn--dark'}`}
                  aria-pressed={shardScenario === 'cross_shard'}
                  onClick={() => resetShard('cross_shard', false)}
                >
                  Cross-Shard (104 → 6809)
                </button>
                <button
                  type="button"
                  className={`neo-btn ${shardScenario === 'intra_shard' ? 'neo-btn--cyan' : 'neo-btn--dark'}`}
                  aria-pressed={shardScenario === 'intra_shard'}
                  onClick={() => resetShard('intra_shard', false)}
                >
                  Intra-Shard (104 → 108)
                </button>
                <button
                  type="button"
                  className={`neo-btn ${shardScenario === 'skew_reshard' && resharded ? 'neo-btn--green' : 'neo-btn--dark'}`}
                  onClick={() => resetShard('skew_reshard', !resharded)}
                >
                  {shardScenario === 'skew_reshard' && resharded ? 'Resharded (Co-located)' : 'Apply Reshard Plan'}
                </button>
              </div>
            ) : (
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                {(
                  [
                    ['healthy', 'Healthy (7/7)'],
                    ['crash_two_backups', 'Crash f=2 (5/7)'],
                    ['crash_three_no_quorum', 'Crash 3 (Stall)'],
                    ['primary_equivocation', 'Primary Equivocation'],
                    ['invalid_signature', 'Bad Sig (n3)'],
                  ] as const
                ).map(([k, lbl]) => (
                  <button
                    key={k}
                    type="button"
                    className={`neo-btn ${pbftScenario === k ? 'neo-btn--cyan' : 'neo-btn--dark'}`}
                    aria-pressed={pbftScenario === k}
                    onClick={() => resetPbft(k)}
                  >
                    {lbl}
                  </button>
                ))}
              </div>
            )}

            <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
              <button
                type="button"
                className="neo-btn neo-btn--green"
                disabled={mode === 'shardledger' ? isTerminalShard : isTerminalPbft}
                onClick={() => setAutoRunning((v) => !v)}
              >
                <Play size={13} aria-hidden="true" />
                <span>{autoRunning ? 'Pause' : 'Run'}</span>
              </button>
              <button
                type="button"
                className="neo-btn"
                disabled={mode === 'shardledger' ? isTerminalShard : isTerminalPbft}
                onClick={handleStep}
              >
                <SkipForward size={13} aria-hidden="true" />
                <span>Step</span>
              </button>
              <button
                type="button"
                className="neo-btn neo-btn--dark"
                onClick={() => (mode === 'shardledger' ? resetShard() : resetPbft())}
              >
                <RotateCcw size={13} aria-hidden="true" />
                <span>Reset</span>
              </button>
            </div>
          </div>

          {/* 1-Line Live Outcome */}
          <div
            aria-live="polite"
            style={{
              marginTop: 12,
              padding: '10px 12px',
              border: `2px solid ${outcomeColor}`,
              background: '#080808',
              display: 'flex',
              flexWrap: 'wrap',
              justifyContent: 'space-between',
              gap: 8,
            }}
          >
            <div>
              <strong style={{ color: outcomeColor }}>
                {mode === 'shardledger' ? shardState.phaseTitle : pbftState.phaseTitle}
              </strong>
              <div style={{ fontSize: 12, color: 'var(--ink-soft)', marginTop: 2 }}>
                {mode === 'shardledger' ? shardState.plainExplanation : pbftState.plainExplanation}
              </div>
            </div>
            <div className="tabular" style={{ fontSize: 12, color: 'var(--ink-muted)' }}>
              {mode === 'shardledger'
                ? `Acct 104: $${shardState.balances[104]} · Acct 6809: $${shardState.balances[6809]}`
                : `View ${pbftState.view} · A: $${pbftState.balances.A} · B: $${pbftState.balances.B}`}
            </div>
          </div>

          {/* Animated SVG Topology */}
          <div style={{ marginTop: 12 }}>
            <TxTopologySvg mode={mode} shardState={shardState} pbftState={pbftState} />
          </div>

          {/* Clickable Nodes Strip */}
          {mode === 'shardledger' ? (
            <div
              style={{
                marginTop: 12,
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(90px, 1fr))',
                gap: 6,
              }}
            >
              {shardState.nodes.map((n) => (
                <button
                  key={n.id}
                  type="button"
                  className={`neo-btn ${!n.alive ? 'neo-btn--dark' : n.role === 'LEADER' ? 'neo-btn--cyan' : ''}`}
                  style={{
                    justifyContent: 'space-between',
                    padding: '6px 8px',
                    borderColor: !n.alive ? 'var(--coral)' : undefined,
                    color: !n.alive ? 'var(--coral)' : undefined,
                  }}
                  aria-label={`Toggle node ${n.label} in ${n.cluster}`}
                  onClick={() => {
                    onInteract();
                    audioEngine.playTick(n.alive ? 'fault' : 'switch');
                    setShardState((prev) => toggleShardNodeAlive(prev, n.id));
                  }}
                >
                  <span>{n.label}</span>
                  <span style={{ fontSize: 10 }}>
                    {!n.alive ? 'DOWN' : `${n.cluster}·${n.role === 'LEADER' ? 'L' : 'F'}`}
                  </span>
                </button>
              ))}
            </div>
          ) : (
            <div
              style={{
                marginTop: 12,
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(110px, 1fr))',
                gap: 6,
              }}
            >
              {pbftState.nodes.map((n) => (
                <div
                  key={n.id}
                  style={{
                    padding: '6px 8px',
                    border: `2px solid ${!n.alive ? 'var(--coral)' : n.byzantine ? 'var(--amber)' : n.id === pbftState.primaryId ? 'var(--cyan)' : '#2b261d'}`,
                    fontSize: 11.5,
                    display: 'flex',
                    justifyContent: 'space-between',
                  }}
                >
                  <strong>{n.label}</strong>
                  <span style={{ color: !n.alive ? 'var(--coral)' : n.byzantine ? 'var(--amber)' : 'var(--ink-muted)' }}>
                    {!n.alive ? 'DOWN' : n.byzantine ? 'BYZ' : n.status}
                  </span>
                </div>
              ))}
            </div>
          )}

          {/* Compact Footer Actions: Inspector + Java Source + SmallBank CSV */}
          <div style={{ marginTop: 14, display: 'flex', flexWrap: 'wrap', gap: 8, alignItems: 'center' }}>
            <button
              type="button"
              className={`neo-btn ${drawerTab === 'inspector' ? 'neo-btn--cyan' : 'neo-btn--dark'}`}
              onClick={() => setDrawerTab((t) => (t === 'inspector' ? 'none' : 'inspector'))}
            >
              CLI Inspector
            </button>
            {mode === 'shardledger' ? (
              <>
                <button
                  type="button"
                  className="neo-btn neo-btn--dark"
                  onClick={() => openJavaSource('shardledger-2pc')}
                >
                  <Code2 size={12} aria-hidden="true" />
                  <span>2PC Java</span>
                </button>
                <button
                  type="button"
                  className="neo-btn neo-btn--dark"
                  onClick={() => openJavaSource('shardledger-wal')}
                >
                  <Code2 size={12} aria-hidden="true" />
                  <span>WAL Java</span>
                </button>
              </>
            ) : (
              <>
                <button
                  type="button"
                  className="neo-btn neo-btn--dark"
                  onClick={() => openJavaSource('pbft-equivocation')}
                >
                  <Code2 size={12} aria-hidden="true" />
                  <span>Equivocation Java</span>
                </button>
                <button
                  type="button"
                  className={`neo-btn ${drawerTab === 'bench' ? 'neo-btn--amber' : 'neo-btn--dark'}`}
                  onClick={() => setDrawerTab((t) => (t === 'bench' ? 'none' : 'bench'))}
                >
                  Recorded SmallBank CSV
                </button>
              </>
            )}
          </div>

          {drawerTab === 'inspector' && (
            <div style={{ marginTop: 12, paddingTop: 12, borderTop: '1px dashed #2b261d' }}>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginBottom: 8 }}>
                {(mode === 'shardledger' ? SHARD_CMDS : PBFT_CMDS).map((cmd) => (
                  <button
                    key={cmd}
                    type="button"
                    className={`term-chip`}
                    style={{
                      borderColor: (mode === 'shardledger' ? shardCmd : pbftCmd) === cmd ? 'var(--cyan)' : undefined,
                      color: (mode === 'shardledger' ? shardCmd : pbftCmd) === cmd ? 'var(--ink)' : undefined,
                    }}
                    onClick={() => (mode === 'shardledger' ? setShardCmd(cmd) : setPbftCmd(cmd))}
                  >
                    {cmd}
                  </button>
                ))}
              </div>
              <pre
                className="inspector-output"
                aria-live="polite"
                style={{
                  margin: 0,
                  padding: 10,
                  background: '#050506',
                  border: '1px solid #2b261d',
                  color: 'var(--ink-soft)',
                  fontSize: 12,
                  maxHeight: 150,
                  overflow: 'auto',
                }}
              >
                <code>{inspectorOutput}</code>
              </pre>
            </div>
          )}

          {drawerTab === 'bench' && mode === 'pbft' && (
            <div style={{ marginTop: 12, overflowX: 'auto', border: '1px solid #2b261d', background: '#050506' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 12 }} className="tabular">
                <thead>
                  <tr style={{ color: 'var(--ink-muted)', borderBottom: '1px solid #2b261d' }}>
                    <th style={{ padding: '6px 10px', textAlign: 'left' }}>op (sb_metrics CSV)</th>
                    <th style={{ padding: '6px 10px', textAlign: 'right' }}>count</th>
                    <th style={{ padding: '6px 10px', textAlign: 'right' }}>p50 (ms)</th>
                    <th style={{ padding: '6px 10px', textAlign: 'right' }}>p95 (ms)</th>
                  </tr>
                </thead>
                <tbody>
                  {PBFT_SMALLBANK_METRICS.map((row) => (
                    <tr key={row.op} style={{ borderBottom: '1px solid #1a1814' }}>
                      <td style={{ padding: '6px 10px' }}>{row.op}</td>
                      <td style={{ padding: '6px 10px', textAlign: 'right' }}>{row.count}</td>
                      <td style={{ padding: '6px 10px', textAlign: 'right' }}>{row.p50Ms.toFixed(1)}</td>
                      <td style={{ padding: '6px 10px', textAlign: 'right' }}>{row.p95Ms.toFixed(1)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
