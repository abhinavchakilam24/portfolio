import { BookOpen, Cpu, GitBranch, IdCard, Terminal, Ticket } from 'lucide-react';
import { resolveAppPath, SUBSYSTEMS, SubsystemId } from '../core/routes';

interface DockProps {
  activeSubsystem: SubsystemId;
  plainSpec: boolean;
  onSelectSubsystem: (id: SubsystemId) => void;
}

const ICONS: Record<SubsystemId, typeof Terminal> = {
  cluster_overview: Terminal,
  notebook: BookOpen,
  badges: IdCard,
  tx_sandbox: GitBranch,
  sched_scope: Cpu,
  connect: Ticket,
};

export function Dock({ activeSubsystem, plainSpec, onSelectSubsystem }: DockProps) {
  return (
    <div className="dock no-print">
      <nav className="dock-row" aria-label="Subsystems">
        {SUBSYSTEMS.map((item) => {
          const Icon = ICONS[item.id];
          const isCurrent = !plainSpec && activeSubsystem === item.id;
          return (
            <a
              key={item.id}
              href={resolveAppPath(item.path)}
              className="dock-item"
              style={{ ['--c' as string]: item.color }}
              aria-label={item.label}
              aria-current={isCurrent ? 'page' : undefined}
              onClick={(e) => {
                if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
                e.preventDefault();
                onSelectSubsystem(item.id);
              }}
            >
              <Icon size={20} strokeWidth={2.3} aria-hidden="true" />
              <span className="dock-tip">{item.moduleName}</span>
            </a>
          );
        })}
      </nav>
    </div>
  );
}
