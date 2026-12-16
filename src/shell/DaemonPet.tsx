import { useEffect, useState } from 'react';
import { SubsystemId } from '../core/routes';

interface DaemonPetProps {
  activeSubsystem: SubsystemId;
  interacted: Record<SubsystemId, boolean>;
  onJump: (id: SubsystemId) => void;
}

const HINTS: Partial<Record<SubsystemId, { target: SubsystemId; text: string; action: string }>> = {
  notebook: {
    target: 'cluster_overview',
    text: "hey — type 'sudo hire abhinav' in the terminal.",
    action: 'back to terminal',
  },
  tx_sandbox: {
    target: 'tx_sandbox',
    text: 'click any node n1..n9 to crash a leader mid-2PC.',
    action: 'got it',
  },
  sched_scope: {
    target: 'sched_scope',
    text: 'drag the corunners slider or toggle fair-only vs bounded-override.',
    action: 'got it',
  },
  connect: {
    target: 'connect',
    text: "don't forget to tear the boarding pass stub.",
    action: 'got it',
  },
};

export function DaemonPet({ activeSubsystem, interacted, onJump }: DaemonPetProps) {
  const [visible, setVisible] = useState(false);
  const [dismissed, setDismissed] = useState<Partial<Record<SubsystemId, boolean>>>({});

  useEffect(() => {
    const onScroll = () => setVisible(window.scrollY > 360);
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  if (!visible) return null;

  const hint = HINTS[activeSubsystem];
  const showBubble =
    Boolean(hint) && !interacted[activeSubsystem] && !dismissed[activeSubsystem];

  return (
    <div className="pet no-print" aria-label="kthread desktop companion">
      {showBubble && hint && (
        <div className="pet-bubble">
          <span>{hint.text}</span>
          <div style={{ display: 'flex', gap: 6, justifyContent: 'flex-end' }}>
            {hint.target !== activeSubsystem && (
              <button
                type="button"
                className="neo-btn neo-btn--cyan"
                style={{ padding: '2px 8px', fontSize: 11 }}
                onClick={() => {
                  setDismissed((d) => ({ ...d, [activeSubsystem]: true }));
                  onJump(hint.target);
                }}
              >
                {hint.action}
              </button>
            )}
            <button
              type="button"
              className="neo-btn"
              style={{ padding: '2px 8px', fontSize: 11 }}
              onClick={() => setDismissed((d) => ({ ...d, [activeSubsystem]: true }))}
            >
              got it
            </button>
          </div>
        </div>
      )}

      <button
        type="button"
        className="pet-btn"
        aria-label="Toggle kthread assistant tip"
        onClick={() => setDismissed((d) => ({ ...d, [activeSubsystem]: !d[activeSubsystem] }))}
      >
        <svg viewBox="0 0 32 32" width="32" height="32" aria-hidden="true">
          <rect x="6" y="8" width="20" height="16" rx="3" fill="#22d3ee" stroke="#000" strokeWidth="2" />
          <rect x="9" y="12" width="14" height="8" fill="#0b0b0c" />
          <rect x="11" y="14" width="3" height="3" fill="#39d353" />
          <rect x="18" y="14" width="3" height="3" fill="#39d353" />
          <line x1="16" y1="8" x2="16" y2="3" stroke="#f2ecdf" strokeWidth="2" />
          <circle cx="16" cy="3" r="2" fill="#ffb000" />
        </svg>
      </button>
    </div>
  );
}
