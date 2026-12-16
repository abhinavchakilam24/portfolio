import { lazy, Suspense, useEffect, useRef, useState } from 'react';
import { ArrowRight, ExternalLink, FileText, Mail } from 'lucide-react';
import { SubsystemId } from '../core/routes';
import { PROFILE } from '../data/portfolio';
import { ClusterTopologyFallback } from './ClusterTopologyFallback';

const LazyClusterTopology3D = lazy(() => import('./ClusterTopology3D'));

interface ClusterOverviewProps {
  reducedMotion: boolean;
  onJumpToSubsystem: (id: SubsystemId) => void;
  onOpenPlainSpec: () => void;
}

export function ClusterOverview({
  reducedMotion,
  onJumpToSubsystem,
  onOpenPlainSpec,
}: ClusterOverviewProps) {
  const stageRef = useRef<HTMLDivElement>(null);
  const [mount3D, setMount3D] = useState(false);
  const [stageVisible, setStageVisible] = useState(true);
  const [focusLayer, setFocusLayer] = useState<'cluster' | 'kernel'>('cluster');

  useEffect(() => {
    if (reducedMotion) return;
    // Defer 3D topology mount past initial paint so Three.js never blocks LCP.
    const timer = window.setTimeout(() => setMount3D(true), 250);
    return () => window.clearTimeout(timer);
  }, [reducedMotion]);

  useEffect(() => {
    const el = stageRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') return;
    const obs = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (entry) setStageVisible(entry.isIntersecting);
      },
      { threshold: 0.1 },
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, []);

  return (
    <div className="hero-grid">
      <div>
        <h1 className="hero__title">{PROFILE.headline}</h1>
        <p className="hero__pitch">{PROFILE.pitch}</p>
        <p className="hero__subpitch">{PROFILE.subpitch}</p>

        <div className="hero__actions">
          <button
            type="button"
            className="sys-btn sys-btn--primary"
            onClick={() => onJumpToSubsystem('tx_sandbox')}
          >
            <span>Break My Distributed System</span>
            <ArrowRight size={14} aria-hidden="true" />
          </button>

          <a
            href={PROFILE.githubUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="sys-btn"
          >
            <span>GitHub</span>
            <ExternalLink size={13} aria-hidden="true" />
          </a>

          <a
            href={PROFILE.linkedinUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="sys-btn"
          >
            <span>LinkedIn</span>
            <ExternalLink size={13} aria-hidden="true" />
          </a>

          <a href={`mailto:${PROFILE.email}`} className="sys-btn">
            <Mail size={13} aria-hidden="true" />
            <span>Email</span>
          </a>

          <button type="button" className="sys-btn" onClick={onOpenPlainSpec}>
            <FileText size={13} aria-hidden="true" />
            <span>Résumé / Spec</span>
          </button>
        </div>

        <div className="hero__telemetry">
          <div className="metric-cell">
            <div className="metric-cell__label">Distributed Consensus</div>
            <div className="metric-cell__val" translate="no">
              Multi-Paxos · 2PC · PBFT
            </div>
          </div>
          <div className="metric-cell">
            <div className="metric-cell__label">Kernel &amp; Storage</div>
            <div className="metric-cell__val" translate="no">
              sched_ext · eBPF · Rust
            </div>
          </div>
          <div className="metric-cell">
            <div className="metric-cell__label">Production Delivery</div>
            <div className="metric-cell__val">Amazon Payments · Broadridge</div>
          </div>
        </div>
      </div>

      <div ref={stageRef} className="topology-stage">
        {reducedMotion || !mount3D ? (
          <ClusterTopologyFallback
            label={reducedMotion ? 'Static topology (reduced motion)' : 'Mounting 3D topology…'}
          />
        ) : (
          <Suspense fallback={<ClusterTopologyFallback label="Loading 3D topology…" />}>
            <LazyClusterTopology3D visible={stageVisible} focusLayer={focusLayer} />
          </Suspense>
        )}

        <div
          style={{
            position: 'absolute',
            top: 10,
            left: 10,
            display: 'flex',
            gap: 6,
            zIndex: 2,
          }}
        >
          <button
            type="button"
            className="sys-btn"
            aria-pressed={focusLayer === 'cluster'}
            style={{ minHeight: 28, padding: '2px 8px', fontSize: '0.72rem' }}
            onClick={() => setFocusLayer('cluster')}
          >
            Cluster Shards
          </button>
          <button
            type="button"
            className="sys-btn"
            aria-pressed={focusLayer === 'kernel'}
            style={{ minHeight: 28, padding: '2px 8px', fontSize: '0.72rem' }}
            onClick={() => setFocusLayer('kernel')}
          >
            Kernel &amp; WAL Bus
          </button>
        </div>

        <div className="topology-stage__caption">
          <span>{reducedMotion ? '2D schematic view' : 'Drag to orbit 3D cluster'}</span>
          <span className="tabular">3 Shards · 9 Nodes</span>
        </div>
      </div>
    </div>
  );
}
