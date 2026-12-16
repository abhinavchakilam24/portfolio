import { useEffect, useMemo, useRef, useState } from 'react';
import { Search } from 'lucide-react';
import { SUBSYSTEMS, SubsystemId } from '../core/routes';
import { PROFILE } from '../data/portfolio';

export interface PaletteAction {
  id: string;
  title: string;
  subtitle: string;
  run: () => void;
}

interface CommandPaletteProps {
  open: boolean;
  plainSpec: boolean;
  onClose: () => void;
  onSelectSubsystem: (id: SubsystemId) => void;
  onTogglePlainSpec: () => void;
  onSwitchSandboxMode: (mode: 'shardledger' | 'pbft') => void;
  onCopyEmail: () => void;
}

export function CommandPalette({
  open,
  plainSpec,
  onClose,
  onSelectSubsystem,
  onTogglePlainSpec,
  onSwitchSandboxMode,
  onCopyEmail,
}: CommandPaletteProps) {
  const [query, setQuery] = useState('');
  const [selectedIndex, setSelectedIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);

  const actions = useMemo<PaletteAction[]>(() => {
    const navActions: PaletteAction[] = SUBSYSTEMS.map((sub) => ({
      id: `nav-${sub.id}`,
      title: `${sub.moduleName} — ${sub.label}`,
      subtitle: `${sub.description} (Key ${sub.shortcut})`,
      run: () => {
        onSelectSubsystem(sub.id);
        onClose();
      },
    }));

    return [
      ...navActions,
      {
        id: 'mode-shardledger',
        title: 'tx_sandbox :: Load ShardLedger (Multi-Paxos + 2PC)',
        subtitle: '9 nodes across 3 shards with WAL rollback & fault injection',
        run: () => {
          onSwitchSandboxMode('shardledger');
          onSelectSubsystem('tx_sandbox');
          onClose();
        },
      },
      {
        id: 'mode-pbft',
        title: 'tx_sandbox :: Load PBFT (7-Replica BFT)',
        subtitle: 'Collector-star PBFT with view change & equivocation scenario',
        run: () => {
          onSwitchSandboxMode('pbft');
          onSelectSubsystem('tx_sandbox');
          onClose();
        },
      },
      {
        id: 'toggle-plain-spec',
        title: plainSpec ? 'Exit Plain Spec Mode' : 'Enter Plain Spec Mode',
        subtitle: 'Toggle clean linear document view for fast reading or printing',
        run: () => {
          onTogglePlainSpec();
          onClose();
        },
      },
      {
        id: 'copy-email',
        title: `Copy email (${PROFILE.email})`,
        subtitle: 'Copy direct contact address to clipboard',
        run: () => {
          onCopyEmail();
          onClose();
        },
      },
      {
        id: 'open-github',
        title: 'Open GitHub Profile',
        subtitle: PROFILE.githubUrl,
        run: () => {
          window.open(PROFILE.githubUrl, '_blank', 'noopener,noreferrer');
          onClose();
        },
      },
    ];
  }, [onClose, onCopyEmail, onSelectSubsystem, onSwitchSandboxMode, onTogglePlainSpec, plainSpec]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return actions;
    const titleMatches = actions.filter((a) => a.title.toLowerCase().includes(q));
    const subOnlyMatches = actions.filter(
      (a) => !a.title.toLowerCase().includes(q) && a.subtitle.toLowerCase().includes(q),
    );
    return [...titleMatches, ...subOnlyMatches];
  }, [actions, query]);

  useEffect(() => {
    if (!open) return;
    setQuery('');
    setSelectedIndex(0);
    // Instant focus on desktop; zero animation on keyboard-invoked palette.
    inputRef.current?.focus();
  }, [open]);

  useEffect(() => {
    if (selectedIndex >= filtered.length) {
      setSelectedIndex(0);
    }
  }, [filtered.length, selectedIndex]);

  if (!open) return null;

  return (
    <div
      className="modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-label="Command Palette"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      onKeyDown={(e) => {
        if (e.key === 'Escape') {
          e.preventDefault();
          onClose();
        } else if (e.key === 'ArrowDown') {
          e.preventDefault();
          setSelectedIndex((i) => (filtered.length ? (i + 1) % filtered.length : 0));
        } else if (e.key === 'ArrowUp') {
          e.preventDefault();
          setSelectedIndex((i) =>
            filtered.length ? (i - 1 + filtered.length) % filtered.length : 0,
          );
        } else if (e.key === 'Enter' && filtered[selectedIndex]) {
          e.preventDefault();
          filtered[selectedIndex].run();
        }
      }}
    >
      <div className="palette">
        <div className="palette__input-row">
          <Search size={16} aria-hidden="true" style={{ color: 'var(--ink-muted)' }} />
          <label htmlFor="cmd-palette-input" className="sr-only">
            Filter commands and subsystems
          </label>
          <input
            ref={inputRef}
            id="cmd-palette-input"
            type="text"
            className="palette__input"
            placeholder="Jump to subsystem, protocol, or action…"
            spellCheck={false}
            autoComplete="off"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setSelectedIndex(0);
            }}
          />
          <button type="button" className="sys-btn" onClick={onClose} style={{ minHeight: 28 }}>
            Esc
          </button>
        </div>

        <ul className="palette__list" role="listbox" aria-label="Available commands">
          {filtered.length === 0 ? (
            <li style={{ padding: '14px 12px', color: 'var(--ink-muted)', fontSize: '0.84rem' }}>
              No matching command. Try “pbft”, “shardledger”, “spec”, or “kernel”.
            </li>
          ) : (
            filtered.map((action, idx) => (
              <li key={action.id}>
                <button
                  type="button"
                  role="option"
                  aria-selected={idx === selectedIndex}
                  data-selected={idx === selectedIndex}
                  className="palette__item"
                  onMouseEnter={() => setSelectedIndex(idx)}
                  onClick={action.run}
                >
                  <div style={{ minWidth: 0 }}>
                    <div className="palette__item-title">{action.title}</div>
                    <div className="palette__item-sub">{action.subtitle}</div>
                  </div>
                </button>
              </li>
            ))
          )}
        </ul>
      </div>
    </div>
  );
}
