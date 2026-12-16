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
    moduleName: 'terminal.app',
    label: 'Terminal & Hero',
    shortLabel: 'terminal',
    path: '/',
    shortcut: '1',
    color: '#22d3ee',
    description: 'open desktop, cli terminal, sticky note, and 3d consensus core',
  },
  {
    id: 'notebook',
    moduleName: 'notebook.app',
    label: 'Education',
    shortLabel: 'notebook',
    path: '/education',
    shortcut: '2',
    color: '#ff7a59',
    description: 'stony brook ms cs, griet btech, aws cert, and timeline',
  },
  {
    id: 'badges',
    moduleName: 'badges.app',
    label: 'Experience',
    shortLabel: 'badges',
    path: '/experience',
    shortcut: '3',
    color: '#38ffb0',
    description: 'amazon payments & broadridge flippable work badges',
  },
  {
    id: 'tx_sandbox',
    moduleName: 'tx_sandbox.app',
    label: 'Tx Sandbox',
    shortLabel: 'sandbox',
    path: '/transactions',
    shortcut: '4',
    color: '#ffb000',
    description: 'break shardledger (multi-paxos + 2pc) or 7-node pbft',
  },
  {
    id: 'sched_scope',
    moduleName: 'kernel.app',
    label: 'Kernel & Vault',
    shortLabel: 'kernel',
    path: '/kernel-storage',
    shortcut: '5',
    color: '#39d353',
    description: 'sched_ext bounded wakeup boosting & secarch vault',
  },
  {
    id: 'connect',
    moduleName: 'boarding_pass.app',
    label: 'Contact',
    shortLabel: 'contact',
    path: '/connect',
    shortcut: '6',
    color: '#e8412c',
    description: 'tearable boarding pass, email, github, and print spec',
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
