import { useEffect } from 'react';

interface KernelPanicOverlayProps {
  open: boolean;
  onDismiss: () => void;
}

export function KernelPanicOverlay({ open, onDismiss }: KernelPanicOverlayProps) {
  useEffect(() => {
    if (!open) return;
    const timer = window.setTimeout(onDismiss, 3200);
    const onKey = () => onDismiss();
    window.addEventListener('keydown', onKey);
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener('keydown', onKey);
    };
  }, [open, onDismiss]);

  if (!open) return null;

  return (
    <div
      className="fx-crash"
      role="alertdialog"
      aria-modal="true"
      aria-label="Kernel panic easter egg"
      onClick={onDismiss}
    >
      <div style={{ color: '#ff4d4d', fontWeight: 700 }}>
        [   42.069104] BUG: unable to handle split-brain at 00000000deadbeef
      </div>
      <div>[   42.069210] #PF: supervisor write access in kernel mode (2pc_coordinator_down)</div>
      <div>[   42.069344] CPU: 0 PID: 1337 Comm: chakilam_os Tainted: G        O 7.0.0-scx</div>
      <div>[   42.069480] Call Trace:</div>
      <div>[   42.069512]  &lt;TASK&gt;</div>
      <div>[   42.069590]  paxos_quorum_lost+0x2a/0x80</div>
      <div>[   42.069641]  wal_undo_prepare_debit+0x14/0x40</div>
      <div>[   42.069703]  bwb_expire_boost_timer+0x08/0x20</div>
      <div style={{ color: '#ffb000', marginTop: 12 }}>
        Kernel panic - not syncing: told you not to open do_not_open.exe
      </div>
      <div style={{ color: '#39d353', marginTop: 18 }}>
        [recovering cluster state… click or press any key to reboot] █
      </div>
    </div>
  );
}
