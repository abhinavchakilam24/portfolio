import fs from 'node:fs';
import path from 'node:path';

const distDir = path.resolve(process.cwd(), 'dist');
const indexPath = path.join(distDir, 'index.html');

if (!fs.existsSync(indexPath)) {
  console.error('[postbuild] dist/index.html not found.');
  process.exit(1);
}

const baseHtml = fs.readFileSync(indexPath, 'utf8');

const ROUTE_META = [
  {
    route: 'education',
    title: 'notebook.app — Education | Abhinav Chakilam',
    description: 'MS Computer Science at Stony Brook University, GRIET BTech, and AWS SAA certification.',
  },
  {
    route: 'transactions',
    title: 'tx_sandbox.app — ShardLedger & PBFT | Abhinav Chakilam',
    description:
      'Interactive deterministic browser simulation of ShardLedger (Multi-Paxos + 2PC) and 7-replica PBFT with fault injection and WAL rollback.',
  },
  {
    route: 'kernel-storage',
    title: 'kernel.app — Linux sched_ext & SecArch | Abhinav Chakilam',
    description:
      'Bounded Wakeup Boosting (C/eBPF sched_ext) scheduling analyzer and Stony Brook FSL archival integrity conceptual probe.',
  },
  {
    route: 'experience',
    title: 'badges.app — Production Engineering | Abhinav Chakilam',
    description:
      'Production systems delivery across Amazon Payments (SageMaker, DynamoDB, Redshift, Argo) and Broadridge (Java, Kafka, 40 TB AWS S3 migration).',
  },
  {
    route: 'connect',
    title: 'boarding_pass.app — Contact & Plain Spec | Abhinav Chakilam',
    description: 'Tearable boarding pass contact handoff, email, GitHub, and LinkedIn.',
  },
];

// Inject crawlable noscript summary before closing </body> for zero-JS crawlers
const noscriptSummary = `<noscript><main style="max-width:72ch;margin:40px auto;padding:16px;font-family:sans-serif;color:#EDF1F5;background:#0B0E12"><h1>Abhinav Chakilam — Building reliable systems, from the kernel to the cluster.</h1><p>MS Computer Science at Stony Brook University (Jan 2027). Ex-Amazon Payments SDE Intern, ~2.5 years at Broadridge. Projects: ShardLedger (Multi-Paxos + 2PC), PBFT (7-replica Byzantine fault tolerance), Bounded Wakeup Boosting (Linux sched_ext C/eBPF), SecArch Integrity (Stony Brook FSL).</p><p>Contact: abhinavchakilam24@gmail.com | GitHub: github.com/abhinavchakilam24</p></main></noscript>`;

const enrichedIndex = baseHtml.replace('</body>', `${noscriptSummary}\n  </body>`);
fs.writeFileSync(indexPath, enrichedIndex, 'utf8');

// GitHub Pages SPA 404 fallback
fs.writeFileSync(path.join(distDir, '404.html'), enrichedIndex, 'utf8');

for (const item of ROUTE_META) {
  const routeDir = path.join(distDir, item.route);
  fs.mkdirSync(routeDir, { recursive: true });
  const html = enrichedIndex
    .replace(/<title>.*?<\/title>/, `<title>${item.title}</title>`)
    .replace(
      /<meta\s+name="description"\s+content="[^"]*"\s*\/>/,
      `<meta name="description" content="${item.description}" />`,
    );
  fs.writeFileSync(path.join(routeDir, 'index.html'), html, 'utf8');
}

console.log('[postbuild] Generated dist/404.html and static route snapshots.');
