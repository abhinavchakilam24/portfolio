import { useEffect, useState } from 'react';
import { Terminal } from 'lucide-react';

interface BootOverlayProps {
  reducedMotion: boolean;
  onComplete: () => void;
  onPlainSpec: () => void;
}

const BOOT_LINES = [
  { subsystem: 'sched_ext', msg: 'attaching bounded_wakeup_boost policy (slice=4ms, budget=20ms/100ms)' },
  { subsystem: 'paxos[0..2]', msg: '9-node shard quorum initialized (Multi-Paxos + 2PC coordinator)' },
  { subsystem: 'pbft[0..6]', msg: '7-replica BFT keyring loaded (f=2, 2f+1=5 quorum)' },
  { subsystem: 'secarch', msg: 'Stony Brook FSL archival integrity overview mounted' },
  { subsystem: 'control_plane', msg: 'chakilam.sys workstation online' },
];

export function BootOverlay({ reducedMotion, onComplete, onPlainSpec }: BootOverlayProps) {
  const [visibleCount, setVisibleCount] = useState<number>(reducedMotion ? BOOT_LINES.length : 1);
  const [exiting, setExiting] = useState(false);

  const dismiss = () => {
    if (exiting) return;
    if (reducedMotion) {
      onComplete();
      return;
    }
    setExiting(true);
    window.setTimeout(onComplete, 320);
  };

  useEffect(() => {
    if (reducedMotion) {
      onComplete();
      return;
    }

    const lineTimer = window.setInterval(() => {
      setVisibleCount((prev) => {
        if (prev >= BOOT_LINES.length) {
          window.clearInterval(lineTimer);
          return prev;
        }
        return prev + 1;
      });
    }, 180);

    const autoTimer = window.setTimeout(() => {
      setExiting(true);
      window.setTimeout(onComplete, 320);
    }, 1350);

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Tab' || e.key === 'Shift' || e.key === 'Meta' || e.key === 'Control') return;
      dismiss();
    };

    window.addEventListener('keydown', onKeyDown);
    return () => {
      window.clearInterval(lineTimer);
      window.clearTimeout(autoTimer);
      window.removeEventListener('keydown', onKeyDown);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [reducedMotion]);

  if (reducedMotion) return null;

  return (
    <div
      className={`boot-overlay${exiting ? ' boot-overlay--exiting' : ''}`}
      role="dialog"
      aria-modal="true"
      aria-label="System boot sequence"
    >
      <div className="boot-card">
        <div className="boot-card__head">
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}>
            <Terminal size={15} aria-hidden="true" />
            <span translate="no">chakilam.sys :: kernel-to-cluster init</span>
          </span>
          <span className="tabular" style={{ color: 'var(--ink-muted)', fontSize: '0.76rem' }}>
            v2026.12
          </span>
        </div>

        <ul className="boot-card__lines" aria-live="polite">
          {BOOT_LINES.slice(0, visibleCount).map((entry) => (
            <li key={entry.subsystem} className="boot-card__line">
              <span className="boot-card__ok">[ ok ]</span>
              <span translate="no" style={{ color: 'var(--signal-cyan)', minWidth: 108 }}>
                {entry.subsystem}
              </span>
              <span>{entry.msg}</span>
            </li>
          ))}
        </ul>

        <div className="boot-card__actions">
          <span style={{ color: 'var(--ink-muted)', fontSize: '0.76rem' }}>
            Press any key to skip…
          </span>
          <div style={{ display: 'flex', gap: 8 }}>
            <button
              type="button"
              className="sys-btn"
              onClick={() => {
                onPlainSpec();
                dismiss();
              }}
            >
              Plain Spec Mode
            </button>
            <button type="button" className="sys-btn sys-btn--primary" onClick={dismiss}>
              Skip to Console
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
