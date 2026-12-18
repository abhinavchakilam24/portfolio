import { FormEvent, lazy, Suspense, useEffect, useRef, useState } from 'react';
import { resolveAppPath, SubsystemId } from '../core/routes';
import { SecretId } from '../core/secrets';
import { PROFILE } from '../data/portfolio';
import { ClusterTopologyFallback } from './ClusterTopologyFallback';

const LazyHeroCore3D = lazy(() => import('./HeroCore3D'));

interface HeroDesktopProps {
  reducedMotion: boolean;
  onJump: (id: SubsystemId) => void;
  onTriggerPanic: () => void;
  onUnlockSecret: (id: SecretId) => void;
  onOfferAccepted: () => void;
  onMatrixMode: () => void;
}

interface TermLine {
  id: number;
  cmd?: string;
  out: string;
}

export function HeroDesktop({
  reducedMotion,
  onJump,
  onTriggerPanic,
  onUnlockSecret,
  onOfferAccepted,
  onMatrixMode,
}: HeroDesktopProps) {
  const stageRef = useRef<HTMLDivElement>(null);
  const [mount3D, setMount3D] = useState(false);
  const [stageVisible, setStageVisible] = useState(true);
  const [sleepDots, setSleepDots] = useState('');
  const [termInput, setTermInput] = useState('');
  const [termLog, setTermLog] = useState<TermLine[]>([
    {
      id: 0,
      out: 'chakilam_os 4.2.0 (tty0) — type "help" or "dmesg". click any node below to break it.',
    },
  ]);

  useEffect(() => {
    if (reducedMotion) return;
    const t = window.setTimeout(() => setMount3D(true), 220);
    return () => window.clearTimeout(t);
  }, [reducedMotion]);

  useEffect(() => {
    const el = stageRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') return;
    const obs = new IntersectionObserver(
      (entries) => {
        if (entries[0]) setStageVisible(entries[0].isIntersecting);
      },
      { threshold: 0.1 },
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, []);

  const runCmd = (raw: string) => {
    const cmd = raw.trim();
    if (!cmd) return;
    const lower = cmd.toLowerCase();

    if (lower === 'clear') {
      setTermLog([]);
      return;
    }

    let out = '';
    if (lower === 'help') {
      out = 'help | uname -a | dmesg | projects | github | resume | sudo hire abhinav | matrix | open <world> | clear';
    } else if (lower === 'uname -a') {
      out = 'Linux chakilam-sys 7.0.0-scx #1 SMP PREEMPT_DYNAMIC x86_64/arm64 sched_ext';
    } else if (lower === 'dmesg') {
      out =
        '[0.004] sched_ext: bwb_policy attached (slice=4ms, budget=20ms/100ms)\n[0.018] paxos: 3 shards online (n1..n9), 2PC WAL armed\n[0.031] pbft: 7 replicas ready (f=2, 2f+1=5)';
    } else if (lower === 'whoami') {
      out = 'abhinav chakilam · ms cs @ stony brook · ex-amazon payments · broadridge';
    } else if (lower === 'projects' || lower === 'ls') {
      out = 'shardledger (paxos+2pc)  pbft (7-node)  bwb (sched_ext)  secarch (sbu fsl)';
    } else if (lower === 'github') {
      window.open(PROFILE.githubUrl, '_blank', 'noopener,noreferrer');
      out = `opening ${PROFILE.githubUrl}…`;
    } else if (lower === 'resume') {
      window.open(resolveAppPath(PROFILE.resumeUrl), '_blank', 'noopener,noreferrer');
      out = 'opening Abhinav_Chakilam_Resume.pdf…';
    } else if (lower === 'sudo hire abhinav') {
      onUnlockSecret('offer');
      onOfferAccepted();
      out = 'root access granted. offer accepted.';
    } else if (lower === 'matrix') {
      onUnlockSecret('matrix');
      onMatrixMode();
      out = 'dumping consensus ring buffer…';
    } else if (lower.startsWith('open ')) {
      const target = lower.slice(5);
      if (target.includes('edu') || target.includes('dmesg')) onJump('notebook');
      else if (target.includes('prod') || target.includes('tmux')) onJump('badges');
      else if (target.includes('tx') || target.includes('sand')) onJump('tx_sandbox');
      else if (target.includes('kern')) onJump('sched_scope');
      else if (target.includes('ssh') || target.includes('con')) onJump('connect');
      out = `switching tty -> ${target}…`;
    } else {
      out = `sh: ${cmd}: command not found (try "help")`;
    }

    setTermLog((prev) => [...prev, { id: Date.now() + prev.length, cmd, out }]);
  };

  const handleTermSubmit = (e: FormEvent) => {
    e.preventDefault();
    runCmd(termInput);
    setTermInput('');
  };

  return (
    <div className="hero">
      <div className="desk">
        {/* Desktop Icons (Left Margin) */}
        <div className="desk-icons" aria-label="Desktop shortcuts">
          <a
            href={resolveAppPath(PROFILE.resumeUrl)}
            target="_blank"
            rel="noopener noreferrer"
            className="desk-icon"
          >
            <span className="ico ico-pdf" aria-hidden="true">
              pdf
            </span>
            <span>resume.pdf</span>
          </a>

          <button
            type="button"
            className="desk-icon"
            onClick={() => onJump('tx_sandbox')}
          >
            <span className="ico ico-box" aria-hidden="true">
              2pc
            </span>
            <span>tx_sandbox/</span>
          </button>

          <button type="button" className="desk-icon" onClick={onTriggerPanic}>
            <span className="ico ico-exe" aria-hidden="true">
              .sh
            </span>
            <span>panic.sh</span>
          </button>
        </div>

        {/* Sticky System Spec Note (Top Right) */}
        <aside className="sticky" aria-label="cluster.conf note">
          <div className="sticky__head">cluster.conf</div>
          <div style={{ textDecoration: 'line-through', opacity: 0.7 }}>[x] multi-paxos + 2pc</div>
          <div style={{ textDecoration: 'line-through', opacity: 0.7 }}>[x] sched_ext ebpf</div>
          <div>[ ] ms cs @ sbu &apos;27</div>
          <button
            type="button"
            className="sticky__sleep"
            onClick={() => {
              onUnlockSecret('insomniac');
              setSleepDots((d) => (d.length >= 4 ? '.' : `${d}.`));
            }}
          >
            [ ] sleep{sleepDots}
          </button>
        </aside>

        {/* Left Top: Headline + Lede + 4 Counters */}
        <div className="desk-main">
          <div className="desk-kicker">Abhinav Chakilam — Systems &amp; Infrastructure Engineer</div>
          <div className="desk-kicker2">
            ms cs · stony brook · ex-amazon payments · broadridge
          </div>

          <h1 className="headline">
            i build <span className="hl">systems</span> that{' '}
            <span className="hl">agree on state, schedule fast,</span> and don&apos;t lose data.
          </h1>

          <p className="lede">
            distributed consensus, linux eBPF schedulers, and low-latency pipelines.{' '}
            <span className="mark">break a node below</span> or inspect the source on GitHub.
          </p>

          <div className="hero-links" aria-label="Primary links">
            <a
              href={resolveAppPath(PROFILE.resumeUrl)}
              target="_blank"
              rel="noopener noreferrer"
              className="term-chip"
            >
              resume.pdf ↗
            </a>
            <a
              href={PROFILE.githubUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="term-chip"
            >
              github ↗
            </a>
            <a
              href={PROFILE.linkedinUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="term-chip"
            >
              linkedin ↗
            </a>
            <a href={`mailto:${PROFILE.email}`} className="term-chip">
              {PROFILE.email}
            </a>
          </div>

          <div className="stats">
            <div className="stat">
              <b>9</b>
              <span>paxos + 2pc nodes</span>
            </div>
            <div className="stat">
              <b>7</b>
              <span>pbft replicas</span>
            </div>
            <div className="stat">
              <b>2.5+</b>
              <span>yrs broadridge</span>
            </div>
            <div className="stat">
              <b>1M</b>
              <span>kafka events/day</span>
            </div>
          </div>
        </div>

        {/* Left Bottom: Embedded Terminal */}
        <div className="desk-win">
          <div className="desk-win__bar">
            <span className="win-dots" aria-hidden="true">
              <span className="win-dot" />
              <span className="win-dot" />
              <span className="win-dot" />
            </span>
            <span>tty0 — bash (try &quot;dmesg&quot; or &quot;help&quot;)</span>
          </div>

          <div className="term-out" aria-live="polite">
            {termLog.map((line) => (
              <div key={line.id}>
                {line.cmd && (
                  <div style={{ color: 'var(--green)' }}>abhinav@sys:~$ {line.cmd}</div>
                )}
                <pre style={{ margin: 0, whiteSpace: 'pre-wrap', fontFamily: 'inherit' }}>{line.out}</pre>
              </div>
            ))}
          </div>

          <form className="term-prompt" onSubmit={handleTermSubmit}>
            <span style={{ color: 'var(--green)' }}>abhinav@sys:~$</span>
            <label htmlFor="hero-term-in" className="sr-only">
              Terminal command input
            </label>
            <input
              id="hero-term-in"
              type="text"
              className="term-in"
              placeholder="type dmesg or help…"
              spellCheck={false}
              autoComplete="off"
              value={termInput}
              onChange={(e) => setTermInput(e.target.value)}
            />
          </form>

          <div className="term-chips">
            {['help', 'dmesg', 'projects', 'github', 'resume', 'sudo hire abhinav'].map((chip) => (
              <button
                key={chip}
                type="button"
                className="term-chip"
                onClick={() => runCmd(chip)}
              >
                {chip}
              </button>
            ))}
          </div>
        </div>

        {/* Right: Open-Space Floating 3D Consensus Core */}
        <div ref={stageRef} className="robot-wrap">
          <div className="robot-canvas-box">
            {reducedMotion || !mount3D ? (
              <ClusterTopologyFallback
                label={reducedMotion ? 'static topology (reduced motion)' : 'booting 3d core…'}
              />
            ) : (
              <Suspense fallback={<ClusterTopologyFallback label="loading 3d core…" />}>
                <LazyHeroCore3D visible={stageVisible} />
              </Suspense>
            )}
          </div>
          <div className="robot-note">
            drag to rotate consensus core.
          </div>
        </div>
      </div>
    </div>
  );
}
