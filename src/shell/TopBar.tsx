import { useEffect, useState } from 'react';
import { Command, FileText, Volume2, VolumeX } from 'lucide-react';
import { SUBSYSTEMS, SubsystemId } from '../core/routes';
import { unifiedTicker } from '../core/ticker';

interface TopBarProps {
  activeSubsystem: SubsystemId;
  plainSpec: boolean;
  sfxEnabled: boolean;
  onTogglePlainSpec: () => void;
  onToggleSfx: () => void;
  onOpenPalette: () => void;
  onNavigateHome: () => void;
}

export function TopBar({
  activeSubsystem,
  plainSpec,
  sfxEnabled,
  onTogglePlainSpec,
  onToggleSfx,
  onOpenPalette,
  onNavigateHome,
}: TopBarProps) {
  const [showMs, setShowMs] = useState(false);
  const [fps, setFps] = useState(60);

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
        const measured = Math.round((frames * 1000) / (now - lastSample));
        setFps(Math.min(120, Math.max(1, measured)));
        frames = 0;
        lastSample = now;
      }
    });

    return unsub;
  }, []);

  const currentModule =
    SUBSYSTEMS.find((s) => s.id === activeSubsystem)?.moduleName ?? 'cluster_overview.sys';
  const frameMs = (1000 / Math.max(1, fps)).toFixed(1);
  const lowFps = fps < 40;

  return (
    <header className="topbar">
      <div className="topbar__left">
        <a
          href="#top"
          className="topbar__brand"
          translate="no"
          onClick={(e) => {
            e.preventDefault();
            onNavigateHome();
          }}
        >
          <span className="topbar__dot" aria-hidden="true" />
          <span>chakilam.sys</span>
        </a>
        <span className="topbar__env" translate="no">
          {plainSpec ? 'plain_spec.md' : currentModule}
        </span>
      </div>

      <div className="topbar__right">
        <button
          type="button"
          className={`topbar__pill topbar__desktop-only tabular${lowFps ? ' topbar__pill--warn' : ''}`}
          onClick={() => setShowMs((v) => !v)}
          aria-label={showMs ? `Frame time ${frameMs} milliseconds, toggle FPS` : `${fps} frames per second, toggle frame time`}
        >
          {showMs ? `${frameMs} ms` : `${fps} fps`}
        </button>

        <button
          type="button"
          className="topbar__pill"
          aria-pressed={plainSpec}
          onClick={onTogglePlainSpec}
        >
          <FileText size={13} aria-hidden="true" />
          <span>Plain Spec</span>
        </button>

        <button
          type="button"
          className="topbar__pill topbar__desktop-only"
          aria-pressed={sfxEnabled}
          aria-label={sfxEnabled ? 'Disable synthesized UI sound effects' : 'Enable synthesized UI sound effects'}
          onClick={onToggleSfx}
        >
          {sfxEnabled ? (
            <Volume2 size={13} aria-hidden="true" />
          ) : (
            <VolumeX size={13} aria-hidden="true" />
          )}
          <span>{sfxEnabled ? 'SFX On' : 'SFX Off'}</span>
        </button>

        <button
          type="button"
          className="topbar__pill"
          onClick={onOpenPalette}
          aria-label="Open command palette (Command K)"
        >
          <Command size={13} aria-hidden="true" />
          <span className="topbar__desktop-only">⌘K</span>
        </button>
      </div>
    </header>
  );
}
