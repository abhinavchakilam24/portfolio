import { useEffect, useState } from 'react';
import { SUBSYSTEMS, SubsystemId } from '../core/routes';
import { SECRETS, SecretId } from '../core/secrets';
import { unifiedTicker } from '../core/ticker';

interface TopBarProps {
  activeSubsystem: SubsystemId;
  plainSpec: boolean;
  sfxEnabled: boolean;
  unlockedSecrets: SecretId[];
  onTogglePlainSpec: () => void;
  onToggleSfx: () => void;
  onOpenPalette: () => void;
  onNavigateHome: () => void;
  onUnlockSecret: (id: SecretId) => void;
}

export function TopBar({
  activeSubsystem,
  plainSpec,
  sfxEnabled,
  unlockedSecrets,
  onTogglePlainSpec,
  onToggleSfx,
  onOpenPalette,
  onNavigateHome,
  onUnlockSecret,
}: TopBarProps) {
  const [showMs, setShowMs] = useState(false);
  const [fps, setFps] = useState(60);
  const [secretsOpen, setSecretsOpen] = useState(false);
  const [timeText, setTimeText] = useState(() =>
    new Intl.DateTimeFormat('en-US', {
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      hour12: false,
      timeZone: 'America/New_York',
    }).format(new Date()),
  );

  useEffect(() => {
    let frames = 0;
    let lastSample = performance.now();
    const warmupUntil = lastSample + 1000;

    const unsub = unifiedTicker.subscribe(() => {
      const now = performance.now();
      if (now < warmupUntil) {
        lastSample = now;
        return;
      }
      frames += 1;
      if (now - lastSample >= 750) {
        setFps(Math.min(120, Math.max(1, Math.round((frames * 1000) / (now - lastSample)))));
        frames = 0;
        lastSample = now;
      }
    });

    const clock = window.setInterval(() => {
      setTimeText(
        new Intl.DateTimeFormat('en-US', {
          hour: '2-digit',
          minute: '2-digit',
          second: '2-digit',
          hour12: false,
          timeZone: 'America/New_York',
        }).format(new Date()),
      );
    }, 1000);

    return () => {
      unsub();
      window.clearInterval(clock);
    };
  }, []);

  const currentModule =
    SUBSYSTEMS.find((s) => s.id === activeSubsystem)?.moduleName ?? 'terminal.app';
  const frameMs = (1000 / Math.max(1, fps)).toFixed(1);

  return (
    <header className="menubar">
      <div className="menubar__left">
        <a
          href="#top"
          className="mb-brand"
          translate="no"
          onClick={(e) => {
            e.preventDefault();
            onNavigateHome();
          }}
        >
          chakilam_os
        </a>
        <span className="mb-app" translate="no">
          {plainSpec ? 'plain_spec.md' : currentModule}
        </span>
      </div>

      <div className="menubar__right">
        <button
          type="button"
          className={`mb-btn mb-desktop-only tabular${fps < 40 ? ' mb-btn--warn' : ''}`}
          onClick={() => setShowMs((v) => !v)}
          aria-label="Toggle FPS and frame time"
        >
          {showMs ? `${frameMs} ms` : `${fps} fps`}
        </button>

        <div className="mb-secrets-wrap">
          <button
            type="button"
            className="mb-btn tabular"
            aria-expanded={secretsOpen}
            onClick={() => {
              onUnlockSecret('nosy');
              setSecretsOpen((v) => !v);
            }}
          >
            secrets {unlockedSecrets.length}/{SECRETS.length}
          </button>

          {secretsOpen && (
            <div className="mb-secrets-pop" role="region" aria-label="Unlocked secrets">
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  borderBottom: '1px dashed #2b261d',
                  paddingBottom: 4,
                }}
              >
                <strong style={{ color: 'var(--cyan)', fontSize: 11 }}>
                  secrets ({unlockedSecrets.length}/{SECRETS.length})
                </strong>
                <button
                  type="button"
                  className="mb-btn"
                  onClick={() => setSecretsOpen(false)}
                >
                  ×
                </button>
              </div>
              {SECRETS.map((sec) => {
                const unlocked = unlockedSecrets.includes(sec.id);
                return (
                  <div key={sec.id} className="mb-secrets-item" data-unlocked={unlocked}>
                    <span>
                      {unlocked ? '[x]' : '[ ]'} {unlocked ? sec.label : '???'}
                    </span>
                    <span style={{ color: 'var(--ink-muted)', fontSize: 10 }}>{sec.hint}</span>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        <button
          type="button"
          className="mb-btn"
          aria-pressed={plainSpec}
          onClick={onTogglePlainSpec}
        >
          Plain Spec
        </button>

        <button
          type="button"
          className="mb-btn mb-desktop-only"
          aria-pressed={sfxEnabled}
          onClick={onToggleSfx}
        >
          sfx {sfxEnabled ? 'on' : 'off'}
        </button>

        <button
          type="button"
          className="mb-btn"
          onClick={onOpenPalette}
          aria-label="Open command palette (Command K)"
        >
          ⌘K
        </button>

        <span className="mb-desktop-only tabular" style={{ color: 'var(--ink-muted)' }}>
          EST {timeText}
        </span>
      </div>
    </header>
  );
}
