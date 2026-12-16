import { ReactNode } from 'react';
import { Code2 } from 'lucide-react';

interface WindowFrameProps {
  id: string;
  modulePath: string;
  active?: boolean;
  badge?: string;
  onViewSource: () => void;
  children: ReactNode;
}

export function WindowFrame({
  id,
  modulePath,
  active = false,
  badge,
  onViewSource,
  children,
}: WindowFrameProps) {
  return (
    <section id={id} className="sys-window" aria-label={modulePath}>
      <div className="sys-window__bar">
        <div className="sys-window__bar-left">
          <span className="sys-window__lights" aria-hidden="true">
            <span className={`sys-window__light${active ? ' sys-window__light--active' : ''}`} />
            <span className="sys-window__light" />
            <span className="sys-window__light" />
          </span>
          <span className="sys-window__path" translate="no">
            ~/chakilam.sys/{modulePath}
          </span>
        </div>

        <div className="sys-window__bar-actions">
          {badge && (
            <span
              className="mono sys-window__badge"
              style={{
                fontSize: '0.72rem',
                color: 'var(--ink-muted)',
              }}
            >
              {badge}
            </span>
          )}
          <button
            type="button"
            className="sys-window__source-btn"
            onClick={onViewSource}
          >
            <Code2 size={13} aria-hidden="true" />
            <span>view source</span>
          </button>
        </div>
      </div>

      <div className="sys-window__body">{children}</div>
    </section>
  );
}
