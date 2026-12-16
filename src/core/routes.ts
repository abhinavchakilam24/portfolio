export type SubsystemId =
  | 'cluster_overview'
  | 'tx_sandbox'
  | 'sched_scope'
  | 'prod_ledger'
  | 'connect';

export interface SubsystemRoute {
  id: SubsystemId;
  moduleName: string;
  label: string;
  shortLabel: string;
  path: string;
  shortcut: string;
  description: string;
}

export const SUBSYSTEMS: SubsystemRoute[] = [
  {
    id: 'cluster_overview',
    moduleName: 'cluster_overview.sys',
    label: 'Overview',
    shortLabel: 'Overview',
    path: '/',
    shortcut: '1',
    description: 'System identity, core engineering pitch, and 3D shard-to-kernel topology',
  },
  {
    id: 'tx_sandbox',
    moduleName: 'tx_sandbox.sys',
    label: 'Tx Sandbox',
    shortLabel: 'Tx Sandbox',
    path: '/transactions',
    shortcut: '2',
    description: 'Interactive ShardLedger (Multi-Paxos + 2PC) and PBFT fault-injection sandbox',
  },
  {
    id: 'sched_scope',
    moduleName: 'sched_scope.ko',
    label: 'Kernel & Storage',
    shortLabel: 'Kernel',
    path: '/kernel-storage',
    shortcut: '3',
    description: 'Bounded Wakeup Boosting (sched_ext) analyzer & SecArch integrity probe',
  },
  {
    id: 'prod_ledger',
    moduleName: 'prod_ledger.log',
    label: 'Experience',
    shortLabel: 'Prod',
    path: '/experience',
    shortcut: '4',
    description: 'Production engineering delivery at Amazon Payments and Broadridge',
  },
  {
    id: 'connect',
    moduleName: 'connect.sh',
    label: 'Console & Connect',
    shortLabel: 'Connect',
    path: '/connect',
    shortcut: '5',
    description: 'Interactive CLI console, education, and direct contact handoff',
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
