import { FormEvent, useState } from 'react';
import { Check, Copy, ExternalLink, FileText } from 'lucide-react';
import { SubsystemId } from '../core/routes';
import { EDUCATION, PROFILE } from '../data/portfolio';

interface ConnectConsoleProps {
  onJumpToSubsystem: (id: SubsystemId) => void;
  onOpenPlainSpec: () => void;
  onCopyEmail: () => void;
  emailCopied: boolean;
}

interface CliEntry {
  id: number;
  cmd: string;
  out: string;
}

const HELP_TEXT = [
  'Available commands:',
  '  whoami                — identity & engineering focus',
  '  ls                    — list subsystems',
  '  open <subsystem>      — jump to overview | transactions | kernel | experience',
  '  inspect shardledger   — summarize Multi-Paxos + 2PC cluster invariants',
  '  cat education.txt     — degrees & coursework',
  '  dmesg                 — kernel & cluster status buffer',
  '  clear                 — clear console output',
].join('\n');

export function ConnectConsole({
  onJumpToSubsystem,
  onOpenPlainSpec,
  onCopyEmail,
  emailCopied,
}: ConnectConsoleProps) {
  const [input, setInput] = useState('');
  const [history, setHistory] = useState<CliEntry[]>([
    {
      id: 0,
      cmd: 'whoami',
      out: `${PROFILE.name} (${PROFILE.location}) — Distributed Systems, OS & Infrastructure Engineer.`,
    },
  ]);

  const executeCommand = (raw: string) => {
    const trimmed = raw.trim();
    if (!trimmed) return;
    const lower = trimmed.toLowerCase();

    if (lower === 'clear') {
      setHistory([]);
      return;
    }

    let out = '';
    if (lower === 'help') {
      out = HELP_TEXT;
    } else if (lower === 'whoami') {
      out = `${PROFILE.name} · MS CS @ Stony Brook (Jan 2027) · ex-Amazon Payments · Broadridge.`;
    } else if (lower === 'ls') {
      out = 'cluster_overview.sys  tx_sandbox.sys  sched_scope.ko  prod_ledger.log  connect.sh';
    } else if (lower === 'inspect shardledger') {
      out = '9 nodes (c1, c2, c3) · Multi-Paxos per shard + 2PC across shards · MapDB WAL undo on abort.';
    } else if (lower === 'cat education.txt') {
      out = EDUCATION.map((e) => `${e.institution} — ${e.degree} (${e.period})`).join('\n');
    } else if (lower === 'dmesg') {
      out =
        '[    0.042] sched_ext: bwb policy attached (slice=4ms, budget=20ms/100ms)\n[    0.118] paxos: 3 shards online, quorum=2/3\n[    0.204] pbft: 7 replicas ready, f=2';
    } else if (lower.startsWith('open ')) {
      const target = lower.replace('open ', '').trim();
      if (target.includes('overview')) {
        onJumpToSubsystem('cluster_overview');
        out = 'Navigating to cluster_overview.sys…';
      } else if (target.includes('tx') || target.includes('trans')) {
        onJumpToSubsystem('tx_sandbox');
        out = 'Navigating to tx_sandbox.sys…';
      } else if (target.includes('kern') || target.includes('sched')) {
        onJumpToSubsystem('sched_scope');
        out = 'Navigating to sched_scope.ko…';
      } else if (target.includes('prod') || target.includes('exp')) {
        onJumpToSubsystem('prod_ledger');
        out = 'Navigating to prod_ledger.log…';
      } else {
        out = `Unknown subsystem "${target}". Run "ls" to list targets.`;
      }
    } else {
      out = `Command not found: "${trimmed}". Type "help" for available commands.`;
    }

    setHistory((prev) => [...prev, { id: Date.now() + prev.length, cmd: trimmed, out }]);
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    executeCommand(input);
    setInput('');
  };

  return (
    <div className="lab-split">
      {/* Left: Interactive Systems CLI */}
      <div className="cli-shell">
        <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', gap: 8 }}>
          <span style={{ color: 'var(--signal-cyan)' }}>visitor@chakilam.sys:~$</span>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
            {['help', 'inspect shardledger', 'cat education.txt', 'dmesg'].map((chip) => (
              <button
                key={chip}
                type="button"
                className="sys-btn"
                style={{ minHeight: 26, padding: '2px 8px', fontSize: '0.72rem' }}
                onClick={() => executeCommand(chip)}
              >
                {chip}
              </button>
            ))}
          </div>
        </div>

        <div className="cli-history" aria-live="polite">
          {history.map((entry) => (
            <div key={entry.id}>
              <div style={{ color: 'var(--signal-emerald)' }}>$ {entry.cmd}</div>
              <pre style={{ margin: '2px 0 0', whiteSpace: 'pre-wrap', fontFamily: 'inherit' }}>
                {entry.out}
              </pre>
            </div>
          ))}
        </div>

        <form className="cli-prompt-row" onSubmit={handleSubmit}>
          <span style={{ color: 'var(--signal-cyan)' }}>$</span>
          <label htmlFor="sys-cli-input" className="sr-only">
            Terminal command input
          </label>
          <input
            id="sys-cli-input"
            type="text"
            className="cli-input"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Type 'help' or 'open tx_sandbox'…"
            spellCheck={false}
            autoComplete="off"
          />
          <button type="submit" className="sys-btn sys-btn--primary" style={{ minHeight: 30 }}>
            Run
          </button>
        </form>
      </div>

      {/* Right: Education & Direct Contact Handoff */}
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
        <div>
          <h2 style={{ fontSize: '1.15rem' }}>Education &amp; Direct Handoff</h2>
          <p style={{ fontSize: '0.84rem', color: 'var(--ink-muted)', marginTop: 4 }}>
            Looking for infrastructure, distributed systems, database, or kernel-adjacent roles.
          </p>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          {EDUCATION.map((ed) => (
            <div
              key={ed.institution}
              style={{
                paddingTop: 8,
                borderTop: '1px solid var(--rule-hairline)',
              }}
            >
              <strong style={{ fontSize: '0.9rem' }}>{ed.institution}</strong>
              <div style={{ fontSize: '0.84rem', color: 'var(--ink-secondary)' }}>{ed.degree}</div>
              <div className="mono" style={{ fontSize: '0.74rem', color: 'var(--ink-muted)' }}>
                {ed.period} · {ed.location}
              </div>
            </div>
          ))}
          <div className="mono" style={{ fontSize: '0.76rem', color: 'var(--signal-emerald)' }}>
            {PROFILE.certification}
          </div>
        </div>

        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
          <button type="button" className="sys-btn sys-btn--primary" onClick={onCopyEmail}>
            {emailCopied ? <Check size={14} aria-hidden="true" /> : <Copy size={14} aria-hidden="true" />}
            <span>{emailCopied ? 'Email Copied' : 'Copy Email'}</span>
          </button>
          <a
            href={PROFILE.githubUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="sys-btn"
          >
            <span>GitHub</span>
            <ExternalLink size={13} aria-hidden="true" />
          </a>
          <a
            href={PROFILE.linkedinUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="sys-btn"
          >
            <span>LinkedIn</span>
            <ExternalLink size={13} aria-hidden="true" />
          </a>
          <button type="button" className="sys-btn" onClick={onOpenPlainSpec}>
            <FileText size={13} aria-hidden="true" />
            <span>Print Spec</span>
          </button>
        </div>
      </div>
    </div>
  );
}
