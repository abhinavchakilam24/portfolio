import { useCallback, useEffect, useRef, useState } from 'react';
import { audioEngine } from './core/audio';
import { matchSubsystemFromLocation, resolveAppPath, SUBSYSTEMS, SubsystemId } from './core/routes';
import { SecretId } from './core/secrets';
import { unifiedTicker } from './core/ticker';
import { useReducedMotion } from './core/useReducedMotion';
import { EDUCATION, EXPERIENCE, PROFILE, PROJECTS } from './data/portfolio';
import { BootOverlay } from './shell/BootOverlay';
import { CommandPalette } from './shell/CommandPalette';
import { DaemonPet } from './shell/DaemonPet';
import { Dock } from './shell/Dock';
import { KernelPanicOverlay } from './shell/KernelPanicOverlay';
import { PlainSpecView } from './shell/PlainSpecView';
import { SourceModal, SourceModalData } from './shell/SourceModal';
import { TopBar } from './shell/TopBar';
import { WindowFrame } from './shell/WindowFrame';
import { BadgesWorld } from './environments/BadgesWorld';
import { BoardingPassWorld } from './environments/BoardingPassWorld';
import { HeroDesktop } from './environments/HeroDesktop';
import { KernelWorld } from './environments/KernelWorld';
import { NotebookWorld } from './environments/NotebookWorld';
import { TxSandboxWorld } from './environments/TxSandboxWorld';

import heroSrc from './environments/HeroDesktop.tsx?raw';
import notebookSrc from './environments/NotebookWorld.tsx?raw';
import badgesSrc from './environments/BadgesWorld.tsx?raw';
import txSandboxSrc from './environments/TxSandboxWorld.tsx?raw';
import kernelSrc from './environments/KernelWorld.tsx?raw';
import boardingSrc from './environments/BoardingPassWorld.tsx?raw';

const WORLD_SOURCES: Record<SubsystemId, SourceModalData> = {
  cluster_overview: {
    title: 'terminal.app',
    filePath: 'src/environments/HeroDesktop.tsx',
    language: 'TypeScript / React',
    caption: 'this is the actual file running the desktop hero right now.',
    code: heroSrc,
    repoUrl: `${PROFILE.githubUrl}/portfolio`,
  },
  notebook: {
    title: 'notebook.app',
    filePath: 'src/environments/NotebookWorld.tsx',
    language: 'TypeScript / React',
    caption: 'this is the actual file running the education notebook right now.',
    code: notebookSrc,
  },
  badges: {
    title: 'badges.app',
    filePath: 'src/environments/BadgesWorld.tsx',
    language: 'TypeScript / React',
    caption: 'this is the actual file running the production lanyards right now.',
    code: badgesSrc,
  },
  tx_sandbox: {
    title: 'tx_sandbox.app',
    filePath: 'src/environments/TxSandboxWorld.tsx',
    language: 'TypeScript / React',
    caption: 'this is the actual file running the ShardLedger & PBFT sandbox right now.',
    code: txSandboxSrc,
    repoUrl: `${PROFILE.githubUrl}/2pc-paxos-distributed-transaction-processing`,
  },
  sched_scope: {
    title: 'kernel.app',
    filePath: 'src/environments/KernelWorld.tsx',
    language: 'TypeScript / React',
    caption: 'this is the actual file running the sched_ext & SecArch world right now.',
    code: kernelSrc,
    repoUrl: `${PROFILE.githubUrl}/bounded-wakeup-scheduler`,
  },
  connect: {
    title: 'boarding_pass.app',
    filePath: 'src/environments/BoardingPassWorld.tsx',
    language: 'TypeScript / React',
    caption: 'this is the actual file running the tearable boarding pass right now.',
    code: boardingSrc,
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
  const [interacted, setInteracted] = useState<Record<SubsystemId, boolean>>({
    cluster_overview: false,
    notebook: false,
    badges: false,
    tx_sandbox: false,
    sched_scope: false,
    connect: false,
  });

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

  const markInteracted = useCallback((id: SubsystemId) => {
    setInteracted((prev) => (prev[id] ? prev : { ...prev, [id]: true }));
  }, []);

  useEffect(() => {
    unifiedTicker.init(reducedMotion);
    return () => unifiedTicker.destroy();
  }, [reducedMotion]);

  useEffect(() => {
    const initial = matchSubsystemFromLocation(window.location.pathname);
    if (initial !== 'cluster_overview') {
      const target = sectionRefs.current[initial];
      window.setTimeout(() => unifiedTicker.scrollToElement(target, true), 60);
    }
  }, []);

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
          window.scrollTo({ top: 0, behavior: reducedMotion ? 'auto' : 'smooth' });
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
                onPlainSpec={() => setPlainSpec(true)}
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
                modulePath="notebook.app"
                barBg="#f6f1e4"
                barFg="#1d3f9c"
                barLine="#d1301f"
                onViewSource={() => setSourceModal(WORLD_SOURCES.notebook)}
              >
                <NotebookWorld />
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
                modulePath="badges.app"
                barBg="#16140f"
                barFg="#d9d4c7"
                barLine="#000"
                onViewSource={() => setSourceModal(WORLD_SOURCES.badges)}
              >
                <BadgesWorld />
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
                modulePath="tx_sandbox.app"
                barBg="#ffb000"
                barFg="#14110d"
                barLine="#000"
                onViewSource={() => setSourceModal(WORLD_SOURCES.tx_sandbox)}
              >
                <TxSandboxWorld
                  mode={sandboxMode}
                  onModeChange={setSandboxMode}
                  onInspectSource={setSourceModal}
                  onInteract={() => markInteracted('tx_sandbox')}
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
                modulePath="kernel.app"
                barBg="#161b22"
                barFg="#39d353"
                barLine="#000"
                onViewSource={() => setSourceModal(WORLD_SOURCES.sched_scope)}
              >
                <KernelWorld
                  onInspectSource={setSourceModal}
                  onInteract={() => markInteracted('sched_scope')}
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
                modulePath="boarding_pass.app"
                barBg="#e8412c"
                barFg="#ffffff"
                barLine="#000"
                onViewSource={() => setSourceModal(WORLD_SOURCES.connect)}
              >
                <BoardingPassWorld
                  emailCopied={emailCopied}
                  onCopyEmail={handleCopyEmail}
                  onPlainSpec={() => setPlainSpec(true)}
                  onTearStub={() => {
                    unlockSecret('boarding');
                    markInteracted('connect');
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

      {!plainSpec && (
        <DaemonPet
          activeSubsystem={activeSubsystem}
          interacted={interacted}
          onJump={navigateToSubsystem}
        />
      )}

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
