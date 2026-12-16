import { CSSProperties, ReactNode } from 'react';

interface WindowFrameProps {
  id: string;
  modulePath: string;
  barBg?: string;
  barFg?: string;
  barLine?: string;
  onViewSource: () => void;
  children: ReactNode;
}

export function WindowFrame({
  id,
  modulePath,
  barBg = '#f2ecdf',
  barFg = '#14110d',
  barLine = '#000',
  onViewSource,
  children,
}: WindowFrameProps) {
  const vars = {
    '--bar-bg': barBg,
    '--bar-fg': barFg,
    '--bar-line': barLine,
  } as CSSProperties;

  return (
    <section id={id} className="win" style={vars} aria-label={modulePath}>
      <div className="win-bar">
        <div className="win-bar__left">
          <span className="win-dots" aria-hidden="true">
            <span className="win-dot" />
            <span className="win-dot" />
            <span className="win-dot" />
          </span>
          <span className="win-title" translate="no">
            ~/chakilam_os/{modulePath}
          </span>
        </div>

        <button type="button" className="win-src-btn" onClick={onViewSource}>
          &lt;/&gt; view source
        </button>
      </div>

      <div className="win-body">{children}</div>
    </section>
  );
}
