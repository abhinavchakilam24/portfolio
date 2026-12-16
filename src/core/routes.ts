export type SubsystemId =
  | 'cluster_overview'
  | 'notebook'
  | 'badges'
  | 'tx_sandbox'
  | 'sched_scope'
  | 'connect';

export interface SubsystemRoute {
  id: SubsystemId;
  moduleName: string;
  label: string;
  shortLabel: string;
  path: string;
  shortcut: string;
  color: string;
  description: string;
}

export const SUBSYSTEMS: SubsystemRoute[] = [
  {
    id: 'cluster_overview',
    moduleName: 'tty0.sys',
    label: 'TTY0 Console',
    shortLabel: 'tty0',
    path: '/',
    shortcut: '1',
    color: '#22d3ee',
    description: 'systems workstation, live shell, and 3d consensus core',
  },
  {
    id: 'notebook',
    moduleName: 'dmesg_edu.log',
    label: 'Education Log',
    shortLabel: 'edu',
    path: '/education',
    shortcut: '2',
    color: '#38bdf8',
    description: 'stony brook ms cs, griet btech, and aws certification',
  },
  {
    id: 'badges',
    moduleName: 'prod_cluster.tty',
    label: 'Production Tmux',
    shortLabel: 'prod',
    path: '/experience',
    shortcut: '3',
    color: '#38ffb0',
    description: 'amazon payments & broadridge production tmux panes',
  },
  {
    id: 'tx_sandbox',
    moduleName: 'tx_sandbox.ko',
    label: 'Tx Sandbox',
    shortLabel: 'tx_ko',
    path: '/transactions',
    shortcut: '4',
    color: '#ffb000',
    description: 'break shardledger (multi-paxos + 2pc) or 7-node pbft',
  },
  {
    id: 'sched_scope',
    moduleName: 'sched_scope.ko',
    label: 'Kernel & Proof',
    shortLabel: 'kernel',
    path: '/kernel-storage',
    shortcut: '5',
    color: '#39d353',
    description: 'sched_ext scheduler, secarch vault, and github proof-of-work',
  },
  {
    id: 'connect',
    moduleName: 'ssh_connect.sh',
    label: 'SSH & Resume',
    shortLabel: 'ssh',
    path: '/connect',
    shortcut: '6',
    color: '#fb7185',
    description: 'ssh handoff, original resume pdf, and direct contact',
  },
];

function normalizeBase(baseUrl: string): string {
  if (!baseUrl || baseUrl === '/') return '';
  return baseUrl.endsWith('/') ? baseUrl.slice(0, -1) : baseUrl;
}

export function resolveAppPath(routePath: string): string {
  const base = normalizeBase(import.meta.env.BASE_URL);
  if (routePath === '/') return base ? `${base}/` : '/';
  return `${base}${routePath}`;
}

export function matchSubsystemFromLocation(pathname: string): SubsystemId {
  const base = normalizeBase(import.meta.env.BASE_URL);
  const stripped = base && pathname.startsWith(base) ? pathname.slice(base.length) || '/' : pathname;
  const clean = stripped.length > 1 && stripped.endsWith('/') ? stripped.slice(0, -1) : stripped;

  const found = SUBSYSTEMS.find((item) => item.path === clean);
  return found ? found.id : 'cluster_overview';
}
