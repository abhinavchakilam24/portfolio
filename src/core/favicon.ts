import { SUBSYSTEMS, SubsystemId } from './routes';

export function updateTabIdentity(subsystem: SubsystemId, plainSpec: boolean): void {
  if (typeof document === 'undefined') return;

  const meta = SUBSYSTEMS.find((s) => s.id === subsystem);
  const label = plainSpec ? 'plain_spec.md' : meta?.moduleName ?? 'tty0.sys';
  const color = plainSpec ? '#f2ecdf' : meta?.color ?? '#22d3ee';

  document.title = `${label} — Abhinav Chakilam`;

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32"><rect width="32" height="32" rx="6" fill="#0b0b0c"/><rect x="2" y="2" width="28" height="28" rx="4" fill="none" stroke="${color}" stroke-width="2.5"/><path d="M8 11 L14 16 L8 21" fill="none" stroke="#39d353" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/><line x1="16" y1="21" x2="24" y2="21" stroke="${color}" stroke-width="2.6" stroke-linecap="round"/></svg>`;
  const encoded = `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;

  let link = document.querySelector<HTMLLinkElement>('link[rel="icon"]');
  if (!link) {
    link = document.createElement('link');
    link.rel = 'icon';
    document.head.appendChild(link);
  }
  link.type = 'image/svg+xml';
  link.href = encoded;
}
