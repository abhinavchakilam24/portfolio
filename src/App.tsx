import { useCallback, useEffect, useRef, useState } from 'react';
import { audioEngine } from './core/audio';
import { updateTabIdentity } from './core/favicon';
import { matchSubsystemFromLocation, resolveAppPath, SUBSYSTEMS, SubsystemId } from './core/routes';
import { SecretId } from './core/secrets';
import { unifiedTicker } from './core/ticker';
import { useReducedMotion } from './core/useReducedMotion';
import { EDUCATION, EXPERIENCE, PROFILE, PROJECTS } from './data/portfolio';
import { BootOverlay } from './shell/BootOverlay';
import { CommandPalette } from './shell/CommandPalette';
import { Dock } from './shell/Dock';
import { KernelPanicOverlay } from './shell/KernelPanicOverlay';
import { PlainSpecView } from './shell/PlainSpecView';
import { SourceModal, SourceModalData } from './shell/SourceModal';
import { TopBar } from './shell/TopBar';
import { WindowFrame } from './shell/WindowFrame';
import { HeroDesktop } from './environments/HeroDesktop';
import { KernelEduWorld } from './environments/KernelEduWorld';
import { KernelWorld } from './environments/KernelWorld';
import { ProdTmuxWorld } from './environments/ProdTmuxWorld';
import { SshConnectWorld } from './environments/SshConnectWorld';
import { TxSandboxWorld } from './environments/TxSandboxWorld';

import heroSrc from './environments/HeroDesktop.tsx?raw';
import eduSrc from './environments/KernelEduWorld.tsx?raw';
import prodSrc from './environments/ProdTmuxWorld.tsx?raw';
import txSandboxSrc from './environments/TxSandboxWorld.tsx?raw';
import kernelSrc from './environments/KernelWorld.tsx?raw';
import sshSrc from './environments/SshConnectWorld.tsx?raw';

const WORLD_SOURCES: Record<SubsystemId, SourceModalData> = {
  cluster_overview: {
    title: 'tty0.sys',
    filePath: 'src/environments/HeroDesktop.tsx',
    language: 'TypeScript / React',
    caption: 'this is the actual file running tty0 right now.',
    code: heroSrc,
    repoUrl: `${PROFILE.githubUrl}/portfolio`,
  },
  notebook: {
    title: 'dmesg_edu.log',
    filePath: 'src/environments/KernelEduWorld.tsx',
    language: 'TypeScript / React',
    caption: 'this is the actual file running the education ring-buffer right now.',
    code: eduSrc,
  },
  badges: {
    title: 'prod_cluster.tty',
    filePath: 'src/environments/ProdTmuxWorld.tsx',
    language: 'TypeScript / React',
    caption: 'this is the actual file running the production tmux panes right now.',
    code: prodSrc,
  },
  tx_sandbox: {
    title: 'tx_sandbox.ko',
    filePath: 'src/environments/TxSandboxWorld.tsx',
    language: 'TypeScript / React',
    caption: 'this is the actual file running the ShardLedger & PBFT sandbox right now.',
    code: txSandboxSrc,
    repoUrl: `${PROFILE.githubUrl}/2pc-paxos-distributed-transaction-processing`,
  },
  sched_scope: {
    title: 'sched_scope.ko',
    filePath: 'src/environments/KernelWorld.tsx',
    language: 'TypeScript / React',
    caption: 'this is the actual file running the sched_ext & SecArch world right now.',
    code: kernelSrc,
    repoUrl: `${PROFILE.githubUrl}/bounded-wakeup-scheduler`,
  },
  connect: {
    title: 'ssh_connect.sh',
    filePath: 'src/environments/SshConnectWorld.tsx',
    language: 'TypeScript / React',
    caption: 'this is the actual file running the SSH & résumé handoff right now.',
    code: sshSrc,
  },
};

export function App() {
  const reducedMotion = useReducedMotion();

  const [booted, setBooted] = useState<boolean>(() => {
    if (typeof window === 'undefined') return true;
    try {
      return window.sessionStorage.getItem('chakilam_booted') === '1';
    } catch {
      return false;
    }
  });

  const [activeSubsystem, setActiveSubsystem] = useState<SubsystemId>(() =>
    typeof window === 'undefined'
      ? 'cluster_overview'
      : matchSubsystemFromLocation(window.location.pathname),
  );
  const [plainSpec, setPlainSpec] = useState(false);
  const [sfxEnabled, setSfxEnabled] = useState(false);
  const [paletteOpen, setPaletteOpen] = useState(false);
  const [sandboxMode, setSandboxMode] = useState<'shardledger' | 'pbft'>('shardledger');
  const [sourceModal, setSourceModal] = useState<SourceModalData | null>(null);
  const [panicOpen, setPanicOpen] = useState(false);
  const [offerOpen, setOfferOpen] = useState(false);
  const [matrixActive, setMatrixActive] = useState(false);
  const [emailCopied, setEmailCopied] = useState(false);
  const [liveAnnouncement, setLiveAnnouncement] = useState('');
  const [unlockedSecrets, setUnlockedSecrets] = useState<SecretId[]>([]);

  const sectionRefs = useRef<Record<SubsystemId, HTMLDivElement | null>>({
    cluster_overview: null,
    notebook: null,
    badges: null,
    tx_sandbox: null,
    sched_scope: null,
    connect: null,
  });

  const unlockSecret = useCallback((id: SecretId) => {
    setUnlockedSecrets((prev) => (prev.includes(id) ? prev : [...prev, id]));
  }, []);

  useEffect(() => {
    unifiedTicker.init(reducedMotion);
    return () => unifiedTicker.destroy();
  }, [reducedMotion]);

  // Dynamic browser tab icon & title per active subsystem
  useEffect(() => {
    updateTabIdentity(activeSubsystem, plainSpec);
  }, [activeSubsystem, plainSpec]);

  useEffect(() => {
    const initial = matchSubsystemFromLocation(window.location.pathname);
    if (initial !== 'cluster_overview') {
      const target = sectionRefs.current[initial];
      window.setTimeout(() => unifiedTicker.scrollToElement(target, true), 60);
    }

    const onPopState = () => {
      const next = matchSubsystemFromLocation(window.location.pathname);
      setPlainSpec(false);
      setActiveSubsystem(next);
      if (next === 'cluster_overview') {
        unifiedTicker.scrollToTop(true);
      } else {
        unifiedTicker.scrollToElement(sectionRefs.current[next], true);
      }
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, [reducedMotion]);

  useEffect(() => {
    if (plainSpec || typeof IntersectionObserver === 'undefined') return;
    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((e) => e.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio);
        const top = visible[0];
        if (top) {
          const id = top.target.getAttribute('data-subsystem') as SubsystemId | null;
          if (id) setActiveSubsystem(id);
        }
      },
      { threshold: [0.2, 0.45], rootMargin: '-12% 0px -35% 0px' },
    );

    SUBSYSTEMS.forEach((sub) => {
      const el = sectionRefs.current[sub.id];
      if (el) observer.observe(el);
    });
    return () => observer.disconnect();
  }, [plainSpec]);

  const navigateToSubsystem = useCallback(
    (id: SubsystemId) => {
      setPlainSpec(false);
      setActiveSubsystem(id);
      audioEngine.playTick('switch');

      const route = SUBSYSTEMS.find((s) => s.id === id);
      if (route) {
        const nextUrl = resolveAppPath(route.path);
        if (window.location.pathname !== nextUrl) {
          window.history.pushState({}, '', nextUrl);
        }
      }

      window.requestAnimationFrame(() => {
        if (id === 'cluster_overview') {
          unifiedTicker.scrollToTop(reducedMotion);
        } else {
          unifiedTicker.scrollToElement(sectionRefs.current[id], reducedMotion);
        }
      });
    },
    [reducedMotion],
  );

  const handleCopyEmail = useCallback(async () => {
    try {
      await navigator.clipboard.writeText(PROFILE.email);
      setEmailCopied(true);
      setLiveAnnouncement(`Copied ${PROFILE.email} to clipboard.`);
      audioEngine.playTick('commit');
      window.setTimeout(() => setEmailCopied(false), 2000);
    } catch {
      setLiveAnnouncement(`Email address: ${PROFILE.email}`);
    }
  }, []);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setPaletteOpen((prev) => !prev);
        return;
      }

      const target = e.target as HTMLElement | null;
      const isTyping =
        target?.tagName === 'INPUT' ||
        target?.tagName === 'TEXTAREA' ||
        target?.isContentEditable;
      if (isTyping || paletteOpen || sourceModal || panicOpen || offerOpen || !booted) return;

      const matched = SUBSYSTEMS.find((s) => s.shortcut === e.key);
      if (matched) {
        e.preventDefault();
        navigateToSubsystem(matched.id);
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [booted, navigateToSubsystem, offerOpen, paletteOpen, panicOpen, sourceModal]);

  useEffect(() => {
    if (!matrixActive) return;
    const t = window.setTimeout(() => setMatrixActive(false), 3000);
    return () => window.clearTimeout(t);
  }, [matrixActive]);

  const completeBoot = () => {
    setBooted(true);
    try {
      window.sessionStorage.setItem('chakilam_booted', '1');
    } catch {
      // Ignore storage errors
    }
  };

  return (
    <div id="top">
      <a href="#main-content" className="skip-link">
        Skip to main content
      </a>

      {!booted && !reducedMotion && (
        <BootOverlay
          reducedMotion={reducedMotion}
          onComplete={completeBoot}
          onPlainSpec={() => setPlainSpec(true)}
        />
      )}

      <TopBar
        activeSubsystem={activeSubsystem}
        plainSpec={plainSpec}
        sfxEnabled={sfxEnabled}
        unlockedSecrets={unlockedSecrets}
        onTogglePlainSpec={() => {
          audioEngine.playTick('switch');
          setPlainSpec((v) => !v);
        }}
        onToggleSfx={() => {
          const next = !sfxEnabled;
          setSfxEnabled(next);
          audioEngine.setEnabled(next);
          if (next) audioEngine.playTick('switch');
        }}
        onOpenPalette={() => setPaletteOpen(true)}
        onNavigateHome={() => navigateToSubsystem('cluster_overview')}
        onUnlockSecret={unlockSecret}
      />

      <main id="main-content">
        {plainSpec ? (
          <PlainSpecView onExitPlainSpec={() => setPlainSpec(false)} />
        ) : (
          <>
            <div
              id="cluster_overview"
              data-subsystem="cluster_overview"
              ref={(el) => {
                sectionRefs.current.cluster_overview = el;
              }}
            >
              <HeroDesktop
                reducedMotion={reducedMotion}
                onJump={navigateToSubsystem}
                onTriggerPanic={() => {
                  unlockSecret('panic');
                  setPanicOpen(true);
                }}
                onUnlockSecret={unlockSecret}
                onOfferAccepted={() => setOfferOpen(true)}
                onMatrixMode={() => setMatrixActive(true)}
              />
            </div>

            <div
              data-subsystem="notebook"
              ref={(el) => {
                sectionRefs.current.notebook = el;
              }}
            >
              <WindowFrame
                id="notebook"
                modulePath="dmesg_edu.log"
                barBg="#080a0d"
                barFg="#38bdf8"
                barLine="#2b323c"
                onViewSource={() => setSourceModal(WORLD_SOURCES.notebook)}
              >
                <KernelEduWorld />
              </WindowFrame>
            </div>

            <div
              data-subsystem="badges"
              ref={(el) => {
                sectionRefs.current.badges = el;
              }}
            >
              <WindowFrame
                id="badges"
                modulePath="prod_cluster.tty"
                barBg="#12171e"
                barFg="#38ffb0"
                barLine="#000"
                onViewSource={() => setSourceModal(WORLD_SOURCES.badges)}
              >
                <ProdTmuxWorld />
              </WindowFrame>
            </div>

            <div
              data-subsystem="tx_sandbox"
              ref={(el) => {
                sectionRefs.current.tx_sandbox = el;
              }}
            >
              <WindowFrame
                id="tx_sandbox"
                modulePath="tx_sandbox.ko"
                barBg="#ffb000"
                barFg="#14110d"
                barLine="#000"
                onViewSource={() => setSourceModal(WORLD_SOURCES.tx_sandbox)}
              >
                <TxSandboxWorld
                  mode={sandboxMode}
                  onModeChange={setSandboxMode}
                  onInspectSource={setSourceModal}
                  onInteract={() => undefined}
                />
              </WindowFrame>
            </div>

            <div
              data-subsystem="sched_scope"
              ref={(el) => {
                sectionRefs.current.sched_scope = el;
              }}
            >
              <WindowFrame
                id="sched_scope"
                modulePath="sched_scope.ko"
                barBg="#161b22"
                barFg="#39d353"
                barLine="#000"
                onViewSource={() => setSourceModal(WORLD_SOURCES.sched_scope)}
              >
                <KernelWorld
                  onInspectSource={setSourceModal}
                  onInteract={() => undefined}
                />
              </WindowFrame>
            </div>

            <div
              data-subsystem="connect"
              ref={(el) => {
                sectionRefs.current.connect = el;
              }}
            >
              <WindowFrame
                id="connect"
                modulePath="ssh_connect.sh"
                barBg="#fb7185"
                barFg="#0b0b0c"
                barLine="#000"
                onViewSource={() => setSourceModal(WORLD_SOURCES.connect)}
              >
                <SshConnectWorld
                  emailCopied={emailCopied}
                  onCopyEmail={handleCopyEmail}
                  onPlainSpec={() => setPlainSpec(true)}
                  onHandshake={() => {
                    unlockSecret('handshake');
                    audioEngine.playTick('commit');
                  }}
                />
              </WindowFrame>
            </div>

            <div className="plain-details">
              <details>
                <summary>$ cat readme.txt (plain text version for screen readers &amp; recruiters)</summary>
                <div style={{ marginTop: 12, display: 'flex', flexDirection: 'column', gap: 10, fontSize: 12.5, color: 'var(--ink-soft)' }}>
                  <div>
                    <strong>{PROFILE.name}</strong> — {PROFILE.headline}
                  </div>
                  <div>
                    <strong>experience:</strong>{' '}
                    {EXPERIENCE.map((e) => `${e.company} (${e.role}, ${e.period})`).join(' · ')}
                  </div>
                  <div>
                    <strong>systems projects:</strong> {PROJECTS.map((p) => p.title).join(' · ')}
                  </div>
                  <div>
                    <strong>education:</strong>{' '}
                    {EDUCATION.map((ed) => `${ed.institution} (${ed.degree}, ${ed.period})`).join(' · ')}
                  </div>
                  <div>
                    <strong>contact:</strong> {PROFILE.email} · {PROFILE.githubUrl}
                  </div>
                </div>
              </details>
            </div>
          </>
        )}
      </main>

      <Dock
        activeSubsystem={activeSubsystem}
        plainSpec={plainSpec}
        onSelectSubsystem={navigateToSubsystem}
      />

      <CommandPalette
        open={paletteOpen}
        plainSpec={plainSpec}
        onClose={() => setPaletteOpen(false)}
        onSelectSubsystem={navigateToSubsystem}
        onTogglePlainSpec={() => setPlainSpec((v) => !v)}
        onSwitchSandboxMode={setSandboxMode}
        onCopyEmail={handleCopyEmail}
      />

      <SourceModal source={sourceModal} onClose={() => setSourceModal(null)} />
      <KernelPanicOverlay open={panicOpen} onDismiss={() => setPanicOpen(false)} />

      {offerOpen && (
        <div
          className="palette-backdrop"
          role="dialog"
          aria-modal="true"
          aria-label="Offer accepted easter egg"
          onClick={() => setOfferOpen(false)}
        >
          <div
            style={{
              background: '#14110d',
              border: '2px solid var(--green)',
              boxShadow: '7px 7px #000',
              padding: 24,
              maxWidth: 420,
            }}
          >
            <div style={{ color: 'var(--green)', fontWeight: 800, fontSize: 18 }}>
              offer accepted.
            </div>
            <p style={{ color: 'var(--ink-soft)', marginTop: 8, fontSize: 13 }}>
              sudo privilege verified. let&apos;s build distributed systems that never wake up at 3am.
            </p>
            <div style={{ marginTop: 16, display: 'flex', gap: 8 }}>
              <button type="button" className="neo-btn neo-btn--green" onClick={handleCopyEmail}>
                copy {PROFILE.email}
              </button>
              <button type="button" className="neo-btn neo-btn--dark" onClick={() => setOfferOpen(false)}>
                close
              </button>
            </div>
          </div>
        </div>
      )}

      {matrixActive && (
        <div
          aria-hidden="true"
          style={{
            position: 'fixed',
            inset: 0,
            zIndex: 115,
            pointerEvents: 'none',
            background: 'rgba(0, 18, 6, 0.45)',
            color: 'var(--green)',
            fontFamily: 'var(--mono)',
            fontSize: 14,
            padding: 20,
            overflow: 'hidden',
          }}
        >
          {Array.from({ length: 18 }, (_, i) => (
            <div key={i} style={{ opacity: 0.75 }}>
              0x{(i * 7919).toString(16)} PREPARE(v=1) → COMMIT(quorum=5/7) → sched_ext_boost(4ms)
            </div>
          ))}
        </div>
      )}

      <div className="sr-only" aria-live="polite">
        {liveAnnouncement}
      </div>
    </div>
  );
}
