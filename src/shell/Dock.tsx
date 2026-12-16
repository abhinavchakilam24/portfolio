import { Cpu, GitBranch, Layers, Server, Terminal } from 'lucide-react';
import { resolveAppPath, SUBSYSTEMS, SubsystemId } from '../core/routes';

interface DockProps {
  activeSubsystem: SubsystemId;
  plainSpec: boolean;
  onSelectSubsystem: (id: SubsystemId) => void;
}

const ICONS: Record<SubsystemId, typeof Cpu> = {
  cluster_overview: Layers,
  tx_sandbox: GitBranch,
  sched_scope: Cpu,
  prod_ledger: Server,
  connect: Terminal,
};

export function Dock({ activeSubsystem, plainSpec, onSelectSubsystem }: DockProps) {
  return (
    <div className="dock-wrap no-print">
      <nav className="dock" aria-label="Subsystems">
        {SUBSYSTEMS.map((item) => {
          const Icon = ICONS[item.id];
          const isCurrent = !plainSpec && activeSubsystem === item.id;
          return (
            <a
              key={item.id}
              href={resolveAppPath(item.path)}
              className="dock__item"
              aria-current={isCurrent ? 'page' : undefined}
              onClick={(e) => {
                if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
                e.preventDefault();
                onSelectSubsystem(item.id);
              }}
            >
              <Icon size={15} aria-hidden="true" />
              <span>{item.shortLabel}</span>
              <span className="dock__kbd" aria-hidden="true">
                {item.shortcut}
              </span>
            </a>
          );
        })}
      </nav>
    </div>
  );
}
