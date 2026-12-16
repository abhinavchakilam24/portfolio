import { FormEvent, lazy, Suspense, useEffect, useRef, useState } from 'react';
import { SubsystemId } from '../core/routes';
import { SecretId } from '../core/secrets';
import { PROFILE } from '../data/portfolio';
import { ClusterTopologyFallback } from './ClusterTopologyFallback';

const LazyHeroCore3D = lazy(() => import('./HeroCore3D'));

interface HeroDesktopProps {
  reducedMotion: boolean;
  onJump: (id: SubsystemId) => void;
  onPlainSpec: () => void;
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
  onPlainSpec,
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
      out: 'chakilam_os 4.2.0 — type "help". or break a shard below.',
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
      out = 'help | projects | github | sudo hire abhinav | matrix | open <world> | clear';
    } else if (lower === 'whoami') {
      out = 'abhinav chakilam · ms cs @ stony brook · ex-amazon payments · broadridge';
    } else if (lower === 'projects' || lower === 'ls') {
      out = 'shardledger (paxos+2pc)  pbft (7-node)  bwb (sched_ext)  secarch (sbu fsl)';
    } else if (lower === 'github') {
      window.open(PROFILE.githubUrl, '_blank', 'noopener,noreferrer');
      out = `opening ${PROFILE.githubUrl}…`;
    } else if (lower === 'sudo hire abhinav') {
      onUnlockSecret('offer');
      onOfferAccepted();
      out = 'root access granted. offer accepted.';
    } else if (lower === 'matrix') {
      onUnlockSecret('matrix');
      onMatrixMode();
      out = 'follow the consensus packets.';
    } else if (lower.startsWith('open ')) {
      const target = lower.slice(5);
      if (target.includes('note') || target.includes('edu')) onJump('notebook');
      else if (target.includes('badge') || target.includes('exp')) onJump('badges');
      else if (target.includes('tx') || target.includes('sand')) onJump('tx_sandbox');
      else if (target.includes('kern')) onJump('sched_scope');
      else if (target.includes('board') || target.includes('con')) onJump('connect');
      out = `jumping to ${target}…`;
    } else {
      out = `command not found: ${cmd} (try "help")`;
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
          <button type="button" className="desk-icon" onClick={onPlainSpec}>
            <span className="ico ico-pdf" aria-hidden="true">
              pdf
            </span>
            <span>resume.pdf</span>
          </button>

          <button
            type="button"
            className="desk-icon"
            onClick={() => onJump('tx_sandbox')}
          >
            <span className="ico ico-box" aria-hidden="true">
              2pc
            </span>
            <span>sandbox/</span>
          </button>

          <button type="button" className="desk-icon" onClick={onTriggerPanic}>
            <span className="ico ico-exe" aria-hidden="true">
              exe
            </span>
            <span>do_not_open.exe</span>
          </button>
        </div>

        {/* Sticky Note (Top Right) */}
        <aside className="sticky" aria-label="todo.txt note">
          <div className="sticky__head">todo.txt</div>
          <div style={{ textDecoration: 'line-through', opacity: 0.7 }}>[x] ship paxos</div>
          <div style={{ textDecoration: 'line-through', opacity: 0.7 }}>[x] amazon intern</div>
          <div>[ ] finish ms cs</div>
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

        {/* Left Top: Massive Headline + Punchy Lede + 4 Big Counters */}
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
            distributed consensus, linux eBPF schedulers, and high-throughput pipelines. no fluff —{' '}
            <span className="mark">break a node below</span> to see how they survive.
          </p>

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

        {/* Left Bottom: Embedded Neo-Brutalist Terminal */}
        <div className="desk-win">
          <div className="desk-win__bar">
            <span className="win-dots" aria-hidden="true">
              <span className="win-dot" />
              <span className="win-dot" />
              <span className="win-dot" />
            </span>
            <span>terminal — try &quot;help&quot;</span>
          </div>

          <div className="term-out" aria-live="polite">
            {termLog.map((line) => (
              <div key={line.id}>
                {line.cmd && (
                  <div style={{ color: 'var(--green)' }}>visitor@chakilam_os:~$ {line.cmd}</div>
                )}
                <div>{line.out}</div>
              </div>
            ))}
          </div>

          <form className="term-prompt" onSubmit={handleTermSubmit}>
            <span style={{ color: 'var(--green)' }}>visitor@chakilam_os:~$</span>
            <label htmlFor="hero-term-in" className="sr-only">
              Terminal command input
            </label>
            <input
              id="hero-term-in"
              type="text"
              className="term-in"
              placeholder="type help…"
              spellCheck={false}
              autoComplete="off"
              value={termInput}
              onChange={(e) => setTermInput(e.target.value)}
            />
          </form>

          <div className="term-chips">
            {['help', 'projects', 'github', 'sudo hire abhinav', 'matrix'].map((chip) => (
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
            grab me. spin the cluster.
            <br />
            (not too fast)
          </div>
        </div>
      </div>
    </div>
  );
}
