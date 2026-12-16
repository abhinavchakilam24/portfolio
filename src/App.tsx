import { useCallback, useEffect, useRef, useState } from 'react';
import { audioEngine } from './core/audio';
import { matchSubsystemFromLocation, resolveAppPath, SUBSYSTEMS, SubsystemId } from './core/routes';
import { unifiedTicker } from './core/ticker';
import { useReducedMotion } from './core/useReducedMotion';
import { EDUCATION, EXPERIENCE, PROFILE, PROJECTS } from './data/portfolio';
import { BootOverlay } from './shell/BootOverlay';
import { CommandPalette } from './shell/CommandPalette';
import { Dock } from './shell/Dock';
import { PlainSpecView } from './shell/PlainSpecView';
import { SourceModal, SourceModalData } from './shell/SourceModal';
import { TopBar } from './shell/TopBar';
import { WindowFrame } from './shell/WindowFrame';
import { ClusterOverview } from './environments/ClusterOverview';
import { ConnectConsole } from './environments/ConnectConsole';
import { ProdLedger } from './environments/ProdLedger';
import { SchedScope } from './environments/SchedScope';
import { TxSandbox } from './environments/TxSandbox';

import clusterOverviewSrc from './environments/ClusterOverview.tsx?raw';
import txSandboxSrc from './environments/TxSandbox.tsx?raw';
import schedScopeSrc from './environments/SchedScope.tsx?raw';
import prodLedgerSrc from './environments/ProdLedger.tsx?raw';
import connectSrc from './environments/ConnectConsole.tsx?raw';

const MODULE_SOURCES: Record<SubsystemId, SourceModalData> = {
  cluster_overview: {
    title: 'cluster_overview.sys',
    filePath: 'src/environments/ClusterOverview.tsx',
    language: 'TypeScript / React',
    caption: 'Hero overview with deferred React Three Fiber topology and static fallback.',
    code: clusterOverviewSrc,
    repoUrl: `${PROFILE.githubUrl}/portfolio`,
  },
  tx_sandbox: {
    title: 'tx_sandbox.sys',
    filePath: 'src/environments/TxSandbox.tsx',
    language: 'TypeScript / React',
    caption: 'Interactive protocol workbench backed by deterministic ShardLedger & PBFT engines.',
    code: txSandboxSrc,
    repoUrl: `${PROFILE.githubUrl}/2pc-paxos-distributed-transaction-processing`,
  },
  sched_scope: {
    title: 'sched_scope.ko',
    filePath: 'src/environments/SchedScope.tsx',
    language: 'TypeScript / React',
    caption: 'Bounded Wakeup Boosting (sched_ext) timeline and SecArch archival probe.',
    code: schedScopeSrc,
    repoUrl: `${PROFILE.githubUrl}/bounded-wakeup-scheduler`,
  },
  prod_ledger: {
    title: 'prod_ledger.log',
    filePath: 'src/environments/ProdLedger.tsx',
    language: 'TypeScript / React',
    caption: 'Production systems delivery across Amazon Payments and Broadridge.',
    code: prodLedgerSrc,
  },
  connect: {
    title: 'connect.sh',
    filePath: 'src/environments/ConnectConsole.tsx',
    language: 'TypeScript / React',
    caption: 'Interactive systems terminal, education credentials, and direct handoff.',
    code: connectSrc,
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
  const [emailCopied, setEmailCopied] = useState(false);
  const [liveAnnouncement, setLiveAnnouncement] = useState('');

  const sectionRefs = useRef<Record<SubsystemId, HTMLDivElement | null>>({
    cluster_overview: null,
    tx_sandbox: null,
    sched_scope: null,
    prod_ledger: null,
    connect: null,
  });

  // Single unified ticker initialization
  useEffect(() => {
    unifiedTicker.init(reducedMotion);
    return () => unifiedTicker.destroy();
  }, [reducedMotion]);

  // Initial route scroll if user opened a deep link (/transactions, etc.)
  useEffect(() => {
    const initial = matchSubsystemFromLocation(window.location.pathname);
    if (initial !== 'cluster_overview') {
      const target = sectionRefs.current[initial];
      window.setTimeout(() => unifiedTicker.scrollToElement(target, true), 60);
    }
  }, []);

  // Track active subsystem in viewport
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
      { threshold: [0.25, 0.5], rootMargin: '-15% 0px -35% 0px' },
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
        unifiedTicker.scrollToElement(sectionRefs.current[id], reducedMotion);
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

  // Global keyboard shortcuts: Cmd/Ctrl+K palette & 1-5 subsystem jumps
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
      if (isTyping || paletteOpen || sourceModal || !booted) return;

      const matched = SUBSYSTEMS.find((s) => s.shortcut === e.key);
      if (matched) {
        e.preventDefault();
        navigateToSubsystem(matched.id);
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [booted, navigateToSubsystem, paletteOpen, sourceModal]);

  const completeBoot = () => {
    setBooted(true);
    try {
      window.sessionStorage.setItem('chakilam_booted', '1');
    } catch {
      // Ignore storage restrictions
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
      />

      <main id="main-content" className="workspace">
        {plainSpec ? (
          <PlainSpecView onExitPlainSpec={() => setPlainSpec(false)} />
        ) : (
          <>
            <div
              data-subsystem="cluster_overview"
              ref={(el) => {
                sectionRefs.current.cluster_overview = el;
              }}
            >
              <WindowFrame
                id="cluster_overview"
                modulePath="cluster_overview.sys"
                active={activeSubsystem === 'cluster_overview'}
                badge="Stony Brook · MS CS"
                onViewSource={() => setSourceModal(MODULE_SOURCES.cluster_overview)}
              >
                <ClusterOverview
                  reducedMotion={reducedMotion}
                  onJumpToSubsystem={navigateToSubsystem}
                  onOpenPlainSpec={() => setPlainSpec(true)}
                />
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
                modulePath="tx_sandbox.sys"
                active={activeSubsystem === 'tx_sandbox'}
                badge="Simulation · Java 21 / gRPC"
                onViewSource={() => setSourceModal(MODULE_SOURCES.tx_sandbox)}
              >
                <TxSandbox
                  mode={sandboxMode}
                  onModeChange={setSandboxMode}
                  onInspectSource={setSourceModal}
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
                active={activeSubsystem === 'sched_scope'}
                badge="C / eBPF · Storage Lab"
                onViewSource={() => setSourceModal(MODULE_SOURCES.sched_scope)}
              >
                <SchedScope onInspectSource={setSourceModal} />
              </WindowFrame>
            </div>

            <div
              data-subsystem="prod_ledger"
              ref={(el) => {
                sectionRefs.current.prod_ledger = el;
              }}
            >
              <WindowFrame
                id="prod_ledger"
                modulePath="prod_ledger.log"
                active={activeSubsystem === 'prod_ledger'}
                badge="Amazon · Broadridge"
                onViewSource={() => setSourceModal(MODULE_SOURCES.prod_ledger)}
              >
                <ProdLedger />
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
                modulePath="connect.sh"
                active={activeSubsystem === 'connect'}
                badge="CLI · Handoff"
                onViewSource={() => setSourceModal(MODULE_SOURCES.connect)}
              >
                <ConnectConsole
                  onJumpToSubsystem={navigateToSubsystem}
                  onOpenPlainSpec={() => setPlainSpec(true)}
                  onCopyEmail={handleCopyEmail}
                  emailCopied={emailCopied}
                />
              </WindowFrame>
            </div>

            {/* Accessible static plain-text specification for screen readers & rapid inspection */}
            <details className="plain-details">
              <summary>$ cat readme.txt (plain-text specification for screen readers and quick review)</summary>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 14, fontSize: '0.88rem', color: 'var(--ink-secondary)' }}>
                <div>
                  <strong>{PROFILE.name}</strong> — {PROFILE.headline}
                </div>
                <div>
                  <strong>Experience:</strong>{' '}
                  {EXPERIENCE.map((e) => `${e.company} (${e.role}, ${e.period})`).join(' · ')}
                </div>
                <div>
                  <strong>Systems Projects:</strong>{' '}
                  {PROJECTS.map((p) => p.title).join(' · ')}
                </div>
                <div>
                  <strong>Education:</strong>{' '}
                  {EDUCATION.map((ed) => `${ed.institution} (${ed.degree}, ${ed.period})`).join(' · ')}
                </div>
                <div>
                  <strong>Contact:</strong> {PROFILE.email} · {PROFILE.githubUrl}
                </div>
              </div>
            </details>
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

      <div className="sr-only" aria-live="polite">
        {liveAnnouncement}
      </div>
    </div>
  );
}
