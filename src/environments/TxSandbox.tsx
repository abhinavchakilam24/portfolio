import { useEffect, useState } from 'react';
import { Code2, Play, RotateCcw, SkipForward, Zap } from 'lucide-react';
import { audioEngine } from '../core/audio';
import { PBFT_SMALLBANK_METRICS } from '../data/benchmarks';
import { SOURCE_EXCERPTS } from '../data/sourceExcerpts';
import { SourceModalData } from '../shell/SourceModal';
import { TxTopologySvg } from './TxTopologySvg';
import {
  createInitialShardLedgerState,
  runShardInspectorCommand,
  ShardLedgerState,
  ShardTxScenario,
  stepShardLedger,
  toggleShardNodeAlive,
} from '../simulations/shardLedger';
import {
  createInitialPbftState,
  PbftFaultScenario,
  PbftState,
  runPbftInspectorCommand,
  stepPbft,
} from '../simulations/pbft';

interface TxSandboxProps {
  mode: 'shardledger' | 'pbft';
  onModeChange: (mode: 'shardledger' | 'pbft') => void;
  onInspectSource: (snippet: SourceModalData) => void;
}

const SHARD_CMDS = ['db', 'log', 'status 1', 'view', 'verify', 'reshard plan'] as const;
const PBFT_CMDS = ['db', 'log', 'status 1', 'view', 'checkpoint'] as const;

export function TxSandbox({ mode, onModeChange, onInspectSource }: TxSandboxProps) {
  // ShardLedger state
  const [shardScenario, setShardScenario] = useState<ShardTxScenario>('cross_shard');
  const [resharded, setResharded] = useState(false);
  const [shardState, setShardState] = useState<ShardLedgerState>(() =>
    createInitialShardLedgerState('cross_shard', false),
  );
  const [shardCmd, setShardCmd] = useState<string>('db');

  // PBFT state
  const [pbftScenario, setPbftScenario] = useState<PbftFaultScenario>('healthy');
  const [pbftState, setPbftState] = useState<PbftState>(() => createInitialPbftState('healthy'));
  const [pbftCmd, setPbftCmd] = useState<string>('db');

  const [autoRunning, setAutoRunning] = useState(false);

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

  useEffect(() => {
    if (!autoRunning) return;
    const isTerminal =
      mode === 'shardledger'
        ? shardState.outcome === 'COMMITTED' ||
          shardState.outcome === 'ABORTED_WAL_ROLLBACK' ||
          shardState.outcome === 'BLOCKED_COORDINATOR_DOWN'
        : pbftState.outcome === 'COMMITTED' ||
          pbftState.outcome === 'VIEW_CHANGED_AND_COMMITTED' ||
          pbftState.outcome === 'STALLED_NO_QUORUM';

    if (isTerminal) {
      setAutoRunning(false);
      return;
    }

    const timer = window.setTimeout(handleStep, 650);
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

  const isTerminalShard =
    shardState.outcome === 'COMMITTED' ||
    shardState.outcome === 'ABORTED_WAL_ROLLBACK' ||
    shardState.outcome === 'BLOCKED_COORDINATOR_DOWN';

  const isTerminalPbft =
    pbftState.outcome === 'COMMITTED' ||
    pbftState.outcome === 'VIEW_CHANGED_AND_COMMITTED' ||
    pbftState.outcome === 'STALLED_NO_QUORUM';

  const inspectorOutput =
    mode === 'shardledger'
      ? runShardInspectorCommand(shardState, shardCmd)
      : runPbftInspectorCommand(pbftState, pbftCmd);

  return (
    <div>
      <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', gap: 12 }}>
        <div>
          <h2 style={{ fontSize: 'clamp(1.25rem, 2.4vw, 1.65rem)' }}>
            Can This Transaction Survive?
          </h2>
          <p style={{ color: 'var(--ink-muted)', fontSize: '0.9rem', marginTop: 4 }}>
            Deterministic browser simulation grounded in my Java 21 / gRPC implementations (not a live cluster).
          </p>
        </div>

        <div className="segmented" role="group" aria-label="Consensus protocol mode">
          <button
            type="button"
            className="segmented__btn"
            aria-pressed={mode === 'shardledger'}
            onClick={() => {
              setAutoRunning(false);
              audioEngine.playTick('switch');
              onModeChange('shardledger');
            }}
          >
            <span translate="no">ShardLedger (Multi-Paxos + 2PC)</span>
          </button>
          <button
            type="button"
            className="segmented__btn"
            aria-pressed={mode === 'pbft'}
            onClick={() => {
              setAutoRunning(false);
              audioEngine.playTick('switch');
              onModeChange('pbft');
            }}
          >
            <span translate="no">PBFT (7 Replicas)</span>
          </button>
        </div>
      </div>

      {/* Controls Toolbar */}
      <div className="sandbox-toolbar" style={{ marginTop: 16 }}>
        {mode === 'shardledger' ? (
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
            <button
              type="button"
              className="sys-btn"
              aria-pressed={shardScenario === 'cross_shard'}
              onClick={() => resetShard('cross_shard', false)}
            >
              Cross-Shard (104 → 6809)
            </button>
            <button
              type="button"
              className="sys-btn"
              aria-pressed={shardScenario === 'intra_shard'}
              onClick={() => resetShard('intra_shard', false)}
            >
              Intra-Shard (104 → 108)
            </button>
            <button
              type="button"
              className="sys-btn"
              aria-pressed={shardScenario === 'skew_reshard'}
              onClick={() => resetShard('skew_reshard', !resharded)}
            >
              {shardScenario === 'skew_reshard' && resharded
                ? 'Reshard Applied (Co-located)'
                : 'Apply Reshard Plan'}
            </button>
          </div>
        ) : (
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
            {(
              [
                ['healthy', 'Healthy (7/7)'],
                ['crash_two_backups', 'Crash f=2 (5/7)'],
                ['crash_three_no_quorum', 'Crash 3 (4/7 Stall)'],
                ['primary_equivocation', 'Primary Equivocation'],
                ['invalid_signature', 'Bad Sig (n3)'],
              ] as const
            ).map(([key, label]) => (
              <button
                key={key}
                type="button"
                className="sys-btn"
                aria-pressed={pbftScenario === key}
                onClick={() => resetPbft(key)}
              >
                {label}
              </button>
            ))}
          </div>
        )}

        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
          <button
            type="button"
            className="sys-btn sys-btn--primary"
            disabled={mode === 'shardledger' ? isTerminalShard : isTerminalPbft}
            onClick={() => setAutoRunning((v) => !v)}
          >
            <Play size={14} aria-hidden="true" />
            <span>{autoRunning ? 'Pause' : 'Run'}</span>
          </button>
          <button
            type="button"
            className="sys-btn"
            disabled={mode === 'shardledger' ? isTerminalShard : isTerminalPbft}
            onClick={handleStep}
          >
            <SkipForward size={14} aria-hidden="true" />
            <span>Step</span>
          </button>
          <button
            type="button"
            className="sys-btn"
            onClick={() => (mode === 'shardledger' ? resetShard() : resetPbft())}
          >
            <RotateCcw size={14} aria-hidden="true" />
            <span>Reset</span>
          </button>
        </div>
      </div>

      {/* Live Outcome Banner */}
      <div
        className="outcome-banner"
        data-outcome={mode === 'shardledger' ? shardState.outcome : pbftState.outcome}
        aria-live="polite"
      >
        <div
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            justifyContent: 'space-between',
            alignItems: 'center',
            gap: 8,
          }}
        >
          <strong className="mono" style={{ fontSize: '0.88rem', color: 'var(--ink-primary)' }}>
            {mode === 'shardledger' ? shardState.phaseTitle : pbftState.phaseTitle}
          </strong>
          <span className="mono tabular" style={{ fontSize: '0.75rem', color: 'var(--ink-muted)' }}>
            {mode === 'shardledger'
              ? `Step ${shardState.stepIndex}/${shardState.maxSteps} · ${shardState.outcome}`
              : `View ${pbftState.view} · Step ${pbftState.stepIndex}/${pbftState.maxSteps} · ${pbftState.outcome}`}
          </span>
        </div>
        <p style={{ fontSize: '0.88rem', color: 'var(--ink-secondary)' }}>
          {mode === 'shardledger' ? shardState.plainExplanation : pbftState.plainExplanation}
        </p>
      </div>

      {/* Interactive Topology + Runtime Inspector */}
      <div className="sandbox-layout">
        <div className="cluster-board">
          <TxTopologySvg mode={mode} shardState={shardState} pbftState={pbftState} />

          {mode === 'shardledger' ? (
            <>
              <div
                style={{
                  display: 'flex',
                  flexWrap: 'wrap',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  gap: 8,
                }}
              >
                <span className="mono" style={{ fontSize: '0.78rem', color: 'var(--ink-muted)' }}>
                  Click any node to crash/recover it (Paxos quorum = 2/3 per shard)
                </span>
                <div style={{ display: 'flex', gap: 6 }}>
                  <button
                    type="button"
                    className="sys-btn"
                    style={{ minHeight: 28, fontSize: '0.72rem' }}
                    onClick={() => openJavaSource('shardledger-2pc')}
                  >
                    <Code2 size={12} aria-hidden="true" />
                    <span>2PC Java</span>
                  </button>
                  <button
                    type="button"
                    className="sys-btn"
                    style={{ minHeight: 28, fontSize: '0.72rem' }}
                    onClick={() => openJavaSource('shardledger-wal')}
                  >
                    <Code2 size={12} aria-hidden="true" />
                    <span>WAL Java</span>
                  </button>
                </div>
              </div>

              <div className="shard-columns">
                {(['c1', 'c2', 'c3'] as const).map((clusterId) => {
                  const members = shardState.nodes.filter((n) => n.cluster === clusterId);
                  const aliveCount = members.filter((n) => n.alive).length;
                  const rangeLabel =
                    clusterId === 'c1'
                      ? '1..3000'
                      : clusterId === 'c2'
                        ? '3001..6000'
                        : shardState.accountShardOverrides[6809] === 'c1'
                          ? '6001..9000 (6809→c1)'
                          : '6001..9000';
                  return (
                    <div key={clusterId} className="shard-group">
                      <div className="shard-group__head">
                        <strong translate="no" style={{ color: 'var(--ink-primary)' }}>
                          Shard {clusterId}
                        </strong>
                        <span className="tabular">{aliveCount}/3 up</span>
                      </div>
                      <div className="mono" style={{ fontSize: '0.68rem', color: 'var(--ink-dim)' }}>
                        Accts {rangeLabel}
                      </div>

                      {members.map((node) => (
                        <button
                          key={node.id}
                          type="button"
                          className={`node-btn${
                            !node.alive
                              ? ' node-btn--down'
                              : node.role === 'LEADER'
                                ? ' node-btn--leader'
                                : ''
                          }`}
                          aria-label={`Toggle node ${node.label} in ${node.cluster}, currently ${
                            node.alive ? node.role : 'crashed'
                          }`}
                          onClick={() => {
                            audioEngine.playTick(node.alive ? 'fault' : 'switch');
                            setShardState((prev) => toggleShardNodeAlive(prev, node.id));
                          }}
                        >
                          <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                            <Zap size={12} aria-hidden="true" />
                            <span>{node.label}</span>
                          </span>
                          <span
                            style={{
                              fontSize: '0.7rem',
                              color: !node.alive
                                ? 'var(--signal-coral)'
                                : node.role === 'LEADER'
                                  ? 'var(--signal-cyan)'
                                  : 'var(--ink-muted)',
                            }}
                          >
                            {!node.alive ? 'DOWN' : `${node.role} · b${node.ballotRound}`}
                          </span>
                        </button>
                      ))}
                    </div>
                  );
                })}
              </div>

              {/* Balances & WAL summary */}
              <div
                style={{
                  display: 'flex',
                  flexWrap: 'wrap',
                  gap: 10,
                  paddingTop: 6,
                  borderTop: '1px solid var(--rule-hairline)',
                }}
              >
                {[104, 108, 6809].map((acct) => (
                  <div
                    key={acct}
                    className="mono tabular"
                    style={{
                      fontSize: '0.76rem',
                      padding: '4px 9px',
                      borderRadius: 4,
                      border: '1px solid var(--rule-hairline)',
                      background: 'var(--bg-panel)',
                    }}
                  >
                    Acct {acct}: <strong style={{ color: 'var(--signal-emerald)' }}>${shardState.balances[acct]}</strong>
                  </div>
                ))}
              </div>
            </>
          ) : (
            <>
              <div
                style={{
                  display: 'flex',
                  flexWrap: 'wrap',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  gap: 8,
                }}
              >
                <span className="mono" style={{ fontSize: '0.78rem', color: 'var(--ink-muted)' }}>
                  7 Replicas · f = 2 · Collector Quorum = 2f + 1 = 5
                </span>
                <div style={{ display: 'flex', gap: 6 }}>
                  <button
                    type="button"
                    className="sys-btn"
                    style={{ minHeight: 28, fontSize: '0.72rem' }}
                    onClick={() => openJavaSource('pbft-equivocation')}
                  >
                    <Code2 size={12} aria-hidden="true" />
                    <span>Equivocation Java</span>
                  </button>
                  <button
                    type="button"
                    className="sys-btn"
                    style={{ minHeight: 28, fontSize: '0.72rem' }}
                    onClick={() => openJavaSource('pbft-viewchange')}
                  >
                    <Code2 size={12} aria-hidden="true" />
                    <span>ViewChange Java</span>
                  </button>
                </div>
              </div>

              <div className="pbft-grid">
                {pbftState.nodes.map((node) => {
                  const isPrimary = node.id === pbftState.primaryId;
                  return (
                    <div
                      key={node.id}
                      className={`node-btn${
                        !node.alive
                          ? ' node-btn--down'
                          : node.byzantine
                            ? ' node-btn--byzantine'
                            : isPrimary
                              ? ' node-btn--leader'
                              : ''
                      }`}
                      style={{ flexDirection: 'column', alignItems: 'flex-start', gap: 4 }}
                    >
                      <div style={{ display: 'flex', width: '100%', justifyContent: 'space-between' }}>
                        <strong>{node.label}</strong>
                        <span
                          style={{
                            fontSize: '0.68rem',
                            color: !node.alive
                              ? 'var(--signal-coral)'
                              : node.byzantine
                                ? 'var(--signal-amber)'
                                : isPrimary
                                  ? 'var(--signal-cyan)'
                                  : 'var(--ink-muted)',
                          }}
                        >
                          {!node.alive
                            ? 'CRASHED'
                            : node.byzantine
                              ? 'BYZANTINE'
                              : isPrimary
                                ? 'PRIMARY'
                                : 'BACKUP'}
                        </span>
                      </div>
                      <span style={{ fontSize: '0.7rem', color: 'var(--ink-muted)' }}>
                        {node.status} {node.assignedSeq ? `· s=${node.assignedSeq}` : ''}
                      </span>
                    </div>
                  );
                })}
              </div>
            </>
          )}

          {/* Active Protocol Messages */}
          <div>
            <div className="mono" style={{ fontSize: '0.72rem', color: 'var(--ink-muted)', marginBottom: 6 }}>
              In-Flight / Last RPC Messages
            </div>
            <div className="packet-feed">
              {(mode === 'shardledger' ? shardState.messages : pbftState.messages).length === 0 ? (
                <span className="mono" style={{ fontSize: '0.74rem', color: 'var(--ink-dim)' }}>
                  No active RPC packets in transit.
                </span>
              ) : (
                (mode === 'shardledger' ? shardState.messages : pbftState.messages).map((pkt) => (
                  <span
                    key={pkt.id}
                    className={`packet-pill${
                      pkt.status !== 'delivered' ? ` packet-pill--${pkt.status}` : ''
                    }`}
                  >
                    {pkt.from} → {pkt.to}: {pkt.label}
                  </span>
                ))
              )}
            </div>
          </div>

          {mode === 'pbft' && (
            <details style={{ marginTop: 4 }}>
              <summary className="mono" style={{ fontSize: '0.75rem', color: 'var(--signal-cyan)', cursor: 'pointer' }}>
                Recorded SmallBank CSV Latency (repo persistent_storage/sb_metrics_1763279125981.csv)
              </summary>
              <div className="bench-table-wrap">
                <table className="bench-table tabular">
                  <thead>
                    <tr>
                      <th>Operation</th>
                      <th>Count</th>
                      <th>Mean (ms)</th>
                      <th>p50 (ms)</th>
                      <th>p95 (ms)</th>
                    </tr>
                  </thead>
                  <tbody>
                    {PBFT_SMALLBANK_METRICS.map((row) => (
                      <tr key={row.op}>
                        <td>{row.op}</td>
                        <td>{row.count}</td>
                        <td>{row.meanMs.toFixed(1)}</td>
                        <td>{row.p50Ms.toFixed(1)}</td>
                        <td>{row.p95Ms.toFixed(1)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </details>
          )}
        </div>

        {/* Runtime CLI Inspector */}
        <aside className="inspector-panel" aria-label="Cluster runtime inspector">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <strong className="mono" style={{ fontSize: '0.8rem', color: 'var(--signal-cyan)' }}>
              Runtime Inspector
            </strong>
            <span className="mono" style={{ fontSize: '0.7rem', color: 'var(--ink-muted)' }}>
              repo CLI parity
            </span>
          </div>

          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
            {(mode === 'shardledger' ? SHARD_CMDS : PBFT_CMDS).map((cmd) => {
              const active = (mode === 'shardledger' ? shardCmd : pbftCmd) === cmd;
              return (
                <button
                  key={cmd}
                  type="button"
                  className="sys-btn"
                  aria-pressed={active}
                  style={{
                    minHeight: 28,
                    padding: '3px 8px',
                    fontSize: '0.72rem',
                    borderColor: active ? 'var(--signal-cyan)' : undefined,
                    color: active ? 'var(--signal-cyan)' : undefined,
                  }}
                  onClick={() => (mode === 'shardledger' ? setShardCmd(cmd) : setPbftCmd(cmd))}
                >
                  {cmd}
                </button>
              );
            })}
          </div>

          <pre className="inspector-output" aria-live="polite">
            <code>{inspectorOutput}</code>
          </pre>

          <div>
            <div className="mono" style={{ fontSize: '0.72rem', color: 'var(--ink-muted)', marginBottom: 4 }}>
              Protocol Event Trace
            </div>
            <div
              className="mono"
              style={{
                fontSize: '0.72rem',
                color: 'var(--ink-secondary)',
                maxHeight: 110,
                overflowY: 'auto',
                display: 'flex',
                flexDirection: 'column',
                gap: 4,
              }}
            >
              {(mode === 'shardledger' ? shardState.events : pbftState.events)
                .slice(-5)
                .map((ev, i) => (
                  <div key={i}>{ev}</div>
                ))}
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
