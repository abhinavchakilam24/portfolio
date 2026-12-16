# DESIGN.md — `chakilam.sys` Portfolio Design & Architecture

> Agreed design specification for Abhinav Chakilam's systems-engineering portfolio, grounded in [PORTFOLIO_CONTEXT.md](./PORTFOLIO_CONTEXT.md), the design audit of `https://portfolio.rishit.site/` and `/how-its-built`, and the installed `frontend-design`, `emil-design-eng`, and `web-design-guidelines` skills.

---

## 1. Product Vision & Narrative Strategy

### Concept: `chakilam.sys` — *Kernel-to-Cluster Control Plane*
Rather than a generic developer card grid or a multi-theme scrapbook of unrelated worlds, the portfolio is designed as a **cohesive, explorable systems workstation** inspired by logic analyzers, kernel telemetry consoles, and distributed-cluster control planes.

* **Core Positioning:** *"Building reliable systems, from the kernel to the cluster."*
* **Audience & Time-to-Signal:**
  * **< 60 seconds (Hiring Managers / Recruiters):** Understand Abhinav's identity (MS CS @ Stony Brook, Jan 2027; Amazon Payments SDE Intern; ~2.5 years @ Broadridge), core focus (distributed systems, OS, databases, infrastructure), flagship projects, and reach GitHub, Résumé PDF, LinkedIn, and Email with zero friction.
  * **< 5 minutes (Infrastructure / Staff Engineers):** Step through real failure modes in a Multi-Paxos + 2PC / PBFT transaction sandbox, inspect kernel `sched_ext` scheduling behavior, view production architecture trade-offs, and read real underlying source code.
* **Zero-Puzzle Rule:** No visitor is ever required to learn terminal commands, solve a puzzle, or complete a simulation to access biographical, experience, or contact information. An explicit **Plain Spec Mode** and semantic HTML fallback exist at all times.

---

## 2. Visual Identity & Design Tokens

### Color System
Original hardware-chassis slate palette with logic-analyzer signal accents (intentionally distinct from `#0b0b0c` + amber retro-terminal palettes, terracotta/cream defaults, or neon-green hacker clichés):

```css
:root {
  color-scheme: dark;

  /* Surfaces */
  --bg-chassis: #0B0E12;      /* Primary workspace background */
  --bg-panel: #12171E;        /* Subsystem windows, drawers, inspector panels */
  --bg-panel-hover: #171E27;  /* Subtle hover elevation */
  --bg-recessed: #080A0D;     /* Terminal, log lanes, topology wells */

  /* Ink & Rules */
  --ink-primary: #EDF1F5;     /* Headings and primary body copy */
  --ink-secondary: #C5D0DE;   /* Dense technical explanations */
  --ink-muted: #8E9BAE;       /* Timestamps, offsets, captions, metadata */
  --rule-hairline: rgba(237, 241, 245, 0.10);
  --rule-strong: rgba(237, 241, 245, 0.22);

  /* Signal Channels (Semantic Protocol & Kernel States) */
  --signal-cyan: #22D3EE;     /* Primary active focus, cluster leader, focus ring */
  --signal-emerald: #34D399;  /* Quorum reached, committed, integrity verified */
  --signal-amber: #F59E0B;    /* 2PC PREPARE, view change, wakeup preemption */
  --signal-coral: #FB7185;    /* Fault injection, crashed node, Byzantine mismatch */

  /* Typography */
  --font-sans: 'IBM Plex Sans', system-ui, -apple-system, sans-serif;
  --font-mono: 'JetBrains Mono', ui-monospace, SFMono-Regular, monospace;

  /* Motion */
  --ease-out: cubic-bezier(0.23, 1, 0.32, 1);
  --ease-in-out: cubic-bezier(0.77, 0, 0.175, 1);
  --ease-drawer: cubic-bezier(0.32, 0.72, 0, 1);
}
```

### Typography Rules
* **Two self-hosted `.woff2` families only** (`IBM Plex Sans` + `JetBrains Mono`) preloaded on initial render to eliminate Google Fonts waterfall latency and FOUT.
* **Prose line length:** `< 75ch` (`max-width: 68ch`) for readability.
* **Numeric precision:** `font-variant-numeric: tabular-nums` on all counters, latencies, term/view numbers, timestamps, and FPS readouts.
* **Anti-template discipline:**
  * No tracked-out ALL-CAPS eyebrow labels above every heading.
  * No decorative `01 / 02 / 03` markers unless representing an actual protocol step sequence.
  * No single-word color/italic accents inside headlines.
  * Use `text-wrap: balance` on display headings and `text-pretty` on body paragraphs.

---

## 3. Layout Architecture & Wireframes

### Desktop (`1440×900`)
```text
+-----------------------------------------------------------------------------+
| [chakilam.sys]  env: tx_sandbox.sys  [60 fps]   [Plain Spec] [SFX] [Resume] |
+-----------------------------------------------------------------------------+
|                                                                             |
|  +-----------------------------------------------------------------------+  |
|  | ~/chakilam.sys/cluster_overview.sys                  [</> view source]|  |
|  |-----------------------------------------------------------------------|  |
|  |  Building reliable systems,        |                                  |  |
|  |  from the kernel to the cluster.   |    [ Lazy R3F 3D Topology ]      |  |
|  |                                    |    3-Shard Consensus Cluster     |  |
|  |  Concise bio + quick links:        |    over Kernel / Storage Bus     |  |
|  |  [GitHub] [Resume] [LinkedIn]      |    (drag to inspect, demand)     |  |
|  +-----------------------------------------------------------------------+  |
|                                                                             |
|  +-----------------------------------------------------------------------+  |
|  | ~/chakilam.sys/tx_sandbox.sys                        [</> view source]|  |
|  |-----------------------------------------------------------------------|  |
|  | [ShardLedger: Multi-Paxos + 2PC] [PBFT: 7 Replicas]                   |  |
|  | Scenario: Cross-shard transfer   [▶ Run] [Step] [Reset] [⚡ Fault]    |  |
|  |-----------------------------------------------------------------------|  |
|  |   Interactive 9-Node / 7-Node Topology Canvas   |  Inspector Drawer   |  |
|  |   (SVG/Canvas2D + clickable node fault targets) |  db | log | view    |  |
|  |                                                 |  status | verify    |  |
|  +-----------------------------------------------------------------------+  |
|                                                                             |
|           [ 1 Overview ] [ 2 Tx Sandbox ] [ 3 Kernel ] [ 4 Prod ] [ 5 CLI ] |
+-----------------------------------------------------------------------------+
```

### Mobile (`390×844`)
* Top telemetry bar compresses cleanly into 3 non-clipping slots: `[chakilam.sys]` · `[active env]` · `[Spec] [Menu]`.
* No floating assistant bubbles overlapping clickable controls.
* Native touch scrolling (`Lenis` disabled on coarse pointers); 3D canvas allows vertical scroll passthrough and stacks cleanly beneath hero copy.
* Transaction sandbox stacks controls above the topology canvas and moves the Inspector (`db`, `log`, `status`, `view`) into a clean tabbed panel below.
* Bottom dock adapts cleanly across `390px` width with `44px+` minimum tap targets and `env(safe-area-inset-bottom)` padding.

---

## 4. Interactive Environments

### 0. `boot.init` — Kernel / Cluster Boot Sequence
* **Duration & Behavior:** ~1.2s lightweight transform-based reveal (zero layout shift / CLS), skipped automatically on repeat session visits and bypassed immediately under `prefers-reduced-motion`.
* **Content:** Concise initialization log (`sched_ext: bounded_wakeup_boost`, `paxos_shards[0..2]: quorum ready`, `secarch_vault: sealed`, `control_plane: ready`) with `[Press any key / Skip]` and `[Plain Spec Mode]` actions.

### 1. `cluster_overview.sys` — Opening & 3D Cluster Topology
* **Content:** Hero headline, succinct positioning (MS CS @ Stony Brook, Amazon Payments SDE Intern, Broadridge), and instant external links (`GitHub`, `Résumé PDF`, `LinkedIn`, `Email`).
* **3D Scene:** Lazy-loaded React Three Fiber (`frameloop="demand"`) interactive model depicting 3 replicated consensus shard pods stacked above a kernel/storage interconnect plane. Pointer drag rotates with spring damping; keyboard arrows / buttons also switch focal layer.

### 2. `tx_sandbox.sys` — Flagship Artifact: *"Can This Transaction Survive?"*
Unifies **ShardLedger** (`2pc-paxos-distributed-transaction-processing`) and **PBFT** (`byzantine-fault-tolerant-transaction-processing`) into one interactive protocol laboratory.

* **Guided Default Scenario:** Opens on an immediately legible cross-shard transfer (*Account A on Shard 1 → Account B on Shard 3*). One click runs or steps through the lifecycle with a plain-English outcome banner (`Committed`, `Aborted (WAL Rollback)`, `Blocked Waiting on Coordinator`, `View Change in Progress`).
* **ShardLedger Mode (Crash-Fault: Multi-Paxos + 2PC):**
  * 9 nodes arranged as 3 replicated shards (3 nodes per shard).
  * Toggle **Intra-Shard** vs. **Cross-Shard** transfer.
  * Step/pause protocol messages (`Paxos Prepare/Accept/Commit` inside shards, `2PC Prepare/Vote/Commit/Abort` across shards).
  * **Fault Injection:** Click any node or use the fault toolbar to crash/recover a shard leader, follower, or coordinator at a critical phase—revealing local consensus vs. cross-shard atomic commit, WAL rollback, and 2PC coordinator blocking.
  * **Runtime Inspector:** Mirrors documented CLI commands (`db`, `log`, `status`, `view`, `verify`, `reshard plan`), plus an optional skewed-workload vs. offline resharding before/after tab.
* **PBFT Mode (Byzantine-Fault: 7 Replicas):**
  * Switches the topology canvas to 7 servers (`f = 2`, `2f + 1 = 5` quorum—verified against repo before implementation).
  * Steps through `Pre-Prepare → Prepare → Commit`, allows triggering a supported faulty primary/replica scenario, exposes **View Changes** and **Checkpoint proofs**, and highlights crash-fault vs. Byzantine-fault assumptions side-by-side.
  * Any conceptual extension not directly implemented in the Java repo must be explicitly labeled **Conceptual PBFT Illustration** rather than a replay of repo code.
* **Implementation & Honesty Model:**
  * Driven by a pure, deterministic TypeScript state machine validated against sanitized traces exported from real Java test runs (explicitly labeled as a browser simulation of the Java 21 / gRPC system).
  * **`</> Inspect Source` Drawer:** Surfaces verified Java code excerpts and links directly to the corresponding repository files.

### 3. `sched_scope.ko` — Kernel & Storage Lab (`Bounded Wakeup Boosting` + `SecArch Integrity`)
* **Bounded Wakeup Boosting (`sched_ext` Logic Analyzer):**
  * Interactive timeline comparing **Baseline vruntime** vs. **Bounded Wakeup Boosting** when an interactive request competes with background CPU-bound workers.
  * Shows custom dispatch queues, shared CPU-time budgets, preemption timers, and both wake-to-run latency and background progress as a genuine engineering trade-off.
  * *Evidence boundary:* Quantitative figures (`~35%` p95 wake-to-run reduction, `46.57 ms → 4.62 ms`) require verified test methodology/report context before display; otherwise label explicitly as an illustrative policy model.
* **SecArch Integrity / Sunduq Probe:**
  * Focused 3-node archival verification view demonstrating block corruption detection and metadata rewrite behavior.
  * *Evidence boundary:* Strictly gated on verifying the `sbu-fsl/secarch-integrity` repository permissions and Abhinav's verified contribution; keep high-level/conceptual (and clearly labeled) if source verification is unavailable.

### 4. `prod_ledger.log` — Production Engineering (`Amazon Payments` & `Broadridge`)
Structured production-trace dossier (no generic SaaS card grid) demonstrating delivery under real-world operational constraints:
* **Amazon Payments — SDE Intern (Summer 2026, Bellevue, WA):**
  * Moving risk-scoring inference toward production low-latency serving (SageMaker + DynamoDB replacing batch/Athena lookup paths), Redshift SQL failure-pattern analysis, and `Argo` agent guardrails.
  * *Confidentiality default:* Per `PORTFOLIO_CONTEXT.md`, focus on serving access patterns, latency rationale, and reliability; keep proprietary architecture and internal metrics omitted unless Abhinav explicitly clears specific résumé figures for public display.
* **Broadridge — Associate Software Engineer (Jan 2023 – Jul 2025, Bangalore, India):**
  * Event-driven Java + Apache Kafka billing pipeline (`1M` daily events across `12` institutional clients; `5 hrs → <7 min` data refresh).
  * Configuration-driven multi-tenant billing platform (`25%` less manual accounting effort).
  * Postage calculation microservice (`200K` daily calculations, USPS rate caching & batched computation).
  * `40 TB` historical billing migration to AWS (`Python`, `S3`, `CloudWatch`, `CloudTrail`; `40%` infrastructure cost reduction).
  * `500K/day` Java & SQL reconciliation pipeline (`30%` accuracy improvement, `50%` less manual intervention) and `150+` scenario Playwright regression suite.

### 5. `connect.sh` — Interactive Console, Education & Handoff
* **Embedded Terminal:** Supports `help`, `whoami`, `ls`, `open <env>`, `inspect shardledger`, `cat education.txt`, `cat readme.txt`, `clear` (plus optional subtle easter-egg commands like `dmesg` or `uname -a`).
* **Education & Credentials:** Stony Brook University (MS CS, Aug 2025 – Jan 2027), GRIET (BTech CSE, Aug 2019 – May 2023), AWS Certified Solutions Architect – Associate.
* **Direct Handoff:** One-click **Copy Email** (`abhinavchakilam24@gmail.com`), **Download Résumé PDF**, **GitHub** (`github.com/abhinavchakilam24`), and **LinkedIn** (`linkedin.com/in/abhinavchakilam`).

---

## 5. Dual-Layer Navigation & Static GitHub Pages Architecture

### Navigation Modes
1. **Top Telemetry Bar:** `chakilam.sys`, active subsystem indicator, `fps`/`ms` toggle, **`Plain Spec`** toggle (switches seamlessly between interactive workstation and a linear technical spec layout), `SFX` toggle (off by default, Web Audio synthesized clicks), and direct `Résumé` / `GitHub` links.
2. **Bottom Floating Dock (`<nav aria-label="Subsystems">`):** 5 subsystem buttons with `1`–`5` hotkeys and an instant **`⌘K` Command Palette** (no open/close animation).
3. **Conventional Routing & Static Fallback:**
   * Clean client routes (`/`, `/transactions`, `/kernel-storage`, `/experience`, `/connect`, `/how-its-built`) backed by GitHub Pages SPA `404.html` routing (or hash-safe routing depending on deployment root).
   * Expandable `<details>` plain-text specification at the bottom + pre-rendered semantic HTML shell (`Person`, `ProfilePage`, project metadata) for screen readers, crawlers, and zero-JS visits.

### Tech Stack & Progressive Loading
* **Core:** Vite 6 + React 19 + TypeScript (strict), modular CSS with layered custom properties.
* **3D:** Three.js + `@react-three/fiber` + `@react-three/drei` in an isolated lazy chunk mounted only after initial paint/hero readiness (`frameloop="demand"`, DPR `<= 2`, paused offscreen).
* **Protocol & Kernel Visuals:** Crisp SVG + Canvas 2D + accessible DOM controls (faster, sharper, and screen-reader friendly vs. forcing WebGL onto text-heavy protocol diagrams).
* **Motion:** Single GSAP ticker coordinating Lenis (desktop fine-pointer wheel only) + ScrollTrigger; CSS transitions/WAAPI for UI states; `motion/react` selectively for interruptible spring drawers.
* **Deployment:** GitHub Actions static build to GitHub Pages, parameterized `base` path (`VITE_BASE_PATH`, defaulting safely for user or project pages).

---

## 6. Pre-Code Source Verification Gates & Roadmap

### Source Verification Checklist (Before Populating Content)
| Item | Required Action | Rule |
| :--- | :--- | :--- |
| `ShardLedger` | Clone `abhinavchakilam24/2pc-paxos-distributed-transaction-processing` locally (outside published bundle) | Verify exact Multi-Paxos + 2PC transitions, WAL rollback, inspection commands, read-path guarantees, and export sanitized test traces |
| `PBFT` | Clone `abhinavchakilam24/byzantine-fault-tolerant-transaction-processing` locally | Verify 7-node quorum (`f=2`, `2f+1=5`), view-change & checkpoint code, SmallBank benchmark setup |
| `Bounded Wakeup Boosting` | Locate/inspect `sched_ext` C/eBPF code & report | Confirm baseline/workload/hardware before quoting `35%` or `46.57 ms → 4.62 ms`; omit or label illustrative otherwise |
| `SecArch Integrity` | Verify `sbu-fsl/secarch-integrity` access & team attribution | Confirm public sharing permission and Abhinav's exact Rust contributions before exposing demo details |
| `Amazon Payments` | Confirm public vs. internal metric policy | Default to architectural rationale without proprietary numbers unless explicitly cleared |

### Implementation Phases
1. **Phase 1 — Source Audit & Trace Export:** Inspect public repos locally; generate verified state-transition specs and sanitized trace JSON.
2. **Phase 2 — Core Shell & `Plain Spec Mode`:** Scaffold Vite + React + TS, tokens, responsive top bar/dock, `⌘K` palette, `boot.init`, and static GitHub Pages pipeline.
3. **Phase 3 — Flagship `tx_sandbox.sys`:** Implement and unit-test deterministic ShardLedger + PBFT TS engines, build interactive canvas, fault injection, inspector, and `</> Inspect Source`.
4. **Phase 4 — Supporting Subsystems & 3D Hero:** Build `sched_scope.ko`, `prod_ledger.log`, `connect.sh`, and lazy R3F 3D topology.
5. **Phase 5 — Craft, Accessibility & Performance Audit:** Run slow-motion animation audit, keyboard/reduced-motion pass, `390×844` + `1440×900` visual review, and production bundle/Lighthouse verification.
