import { useEffect, useState } from 'react';

interface BootOverlayProps {
  reducedMotion: boolean;
  onComplete: () => void;
  onPlainSpec: () => void;
}

const BIOS_LINES = [
  'CHAKILAM_OS BIOS v4.2.0   (c) 2026 abhinav chakilam.',
  'cpu0: sched_ext @ 4ms slice        mem: 65536K ... 65536K OK',
  '',
  'detecting hardware',
  '  [ ok ] paxos_shards ............. 9 nodes across 3 clusters',
  '  [ ok ] pbft_quorum .............. 7 replicas, f=2 armed',
  '  [ ok ] secarch_vault ............ conceptual 3-node erasure',
  '  [ ok ] sleep_scheduler .......... starved (working as intended)',
];

export function BootOverlay({ reducedMotion, onComplete, onPlainSpec }: BootOverlayProps) {
  const [count, setCount] = useState(reducedMotion ? BIOS_LINES.length : 2);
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

    const stepTimer = window.setInterval(() => {
      setCount((c) => {
        if (c >= BIOS_LINES.length) {
          window.clearInterval(stepTimer);
          return c;
        }
        return c + 1;
      });
    }, 150);

    const autoTimer = window.setTimeout(dismiss, 1450);

    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Tab' || e.key === 'Shift' || e.key === 'Meta' || e.key === 'Control') return;
      dismiss();
    };
    window.addEventListener('keydown', onKey);
    return () => {
      window.clearInterval(stepTimer);
      window.clearTimeout(autoTimer);
      window.removeEventListener('keydown', onKey);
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
      <div className="boot-lines" aria-live="polite">
        {BIOS_LINES.slice(0, count).map((line, i) => (
          <div
            key={i}
            style={{
              minHeight: 20,
              color: line.includes('[ ok ]')
                ? 'var(--green)'
                : i === 0
                  ? 'var(--cyan)'
                  : 'var(--ink-soft)',
            }}
          >
            {line}
          </div>
        ))}
      </div>

      <div
        style={{
          display: 'flex',
          flexWrap: 'wrap',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 12,
          paddingTop: 16,
          borderTop: '1px dashed #2b261d',
        }}
      >
        <span style={{ color: 'var(--ink-muted)', fontSize: 12 }}>
          press any key to skip. nobody reads kernel logs anyway.
        </span>
        <div style={{ display: 'flex', gap: 8 }}>
          <button
            type="button"
            className="neo-btn neo-btn--dark"
            onClick={() => {
              onPlainSpec();
              dismiss();
            }}
          >
            Plain Spec
          </button>
          <button type="button" className="neo-btn neo-btn--cyan" onClick={dismiss}>
            Skip to Console
          </button>
        </div>
      </div>
    </div>
  );
}
