# AGENTS.md — Development Guidelines for `chakilam.sys`

> Mandatory engineering, design, truthfulness, and accessibility rules for all agents and contributors modifying this repository. Consult [DESIGN.md](./DESIGN.md) and [PORTFOLIO_CONTEXT.md](./PORTFOLIO_CONTEXT.md) before making architectural or content changes.

---

## 1. Source Truthfulness & Confidentiality Boundaries

1. **Never fabricate professional claims:** Every role, metric, benchmark, algorithm claim, and repository link must come directly from verified local sources (`PORTFOLIO_CONTEXT.md`, approved résumé, or inspected source code/reports).
2. **Distinguish simulation vs. measurement vs. concept:**
   * Browser protocol sandboxes (`tx_sandbox.sys`, `sched_scope.ko`) must be explicitly labeled as **deterministic browser simulations** or **sanitized trace replays**—never pretend the static GitHub Pages site is running a live Java/gRPC cluster or Linux kernel.
   * Never generate synthetic throughput/latency numbers and present them as measured results.
   * If a protocol scenario (e.g., an advanced Byzantine equivocation case) is conceptual rather than implemented in Abhinav's repo, label it explicitly as a **Conceptual Illustration**.
3. **Keep cloned reference repos outside the published bundle:** When cloning `2pc-paxos-distributed-transaction-processing`, `byzantine-fault-tolerant-transaction-processing`, or other reference repos locally for inspection, store them outside `src/` and `public/` (e.g., `/tmp` or a gitignored `.refs/` directory) and respect their licenses.
4. **Confidentiality gates:**
   * **Amazon Payments:** Default to describing architectural rationale (inference serving latency, DynamoDB + SageMaker integration, validation pipelines, `Argo` guardrails) without exposing proprietary architecture or internal numbers unless Abhinav explicitly clears specific résumé metrics.
   * **SecArch Integrity (`sbu-fsl/secarch-integrity`):** Attribute Stony Brook File Systems and Storage Lab collaboration accurately; never publish private research code, unpublished parameters, or unverified claims.

---

## 2. Project Architecture & Code Quality

### Directory Boundaries
```text
src/
  core/          # Routing, single-ticker scheduler, audio synth, keyboard/command registry
  data/          # Verified structured portfolio content, sanitized trace fixtures, source snippets
  simulations/   # Pure, framework-agnostic TypeScript state machines (ShardLedger, PBFT, BWB, SecArch)
  shell/         # Top telemetry bar, floating dock, Command Palette (⌘K), boot overlay, Plain Spec Mode
  environments/  # Feature modules (cluster_overview, tx_sandbox, sched_scope, prod_ledger, connect)
  styles/        # Layered CSS tokens, base reset, typography, motion curves
tests/           # Unit tests for deterministic simulation engines & trace parity
scripts/         # Post-build static fallback & GitHub Pages SPA 404 generator
```

### Engineering Standards
* **Strict Separation of Simulation & UI:** Keep `src/simulations/*` 100% pure TypeScript with zero React, DOM, Canvas, or Three.js imports. Every state transition must be deterministic and unit-tested.
* **No Duplicate Logic:** Extract shared protocol steppers, inspector formatters, and drawer primitives rather than duplicating markup across ShardLedger/PBFT or desktop/mobile views.
* **Typed & Strict:** TypeScript `strict: true`; no `any` escapes in simulation models or public component APIs.
* **Comments & Docstrings:** Document concise module/function purpose and explain *why* for non-obvious invariants (e.g., protocol tie-breakers, GSAP/R3F ticker coordination, reduced-motion branches). Preserve unrelated existing comments.

---

## 3. Progressive Loading & Performance Rules

1. **Single Unified Clock:** Coordinate Lenis (desktop fine-pointer wheel only), GSAP ScrollTrigger, and on-demand Three.js rendering (`frameloop="demand"`) on one ticker so animations never fight each other.
2. **Isolate Heavy Bundles:**
   * Never statically import `three`, `@react-three/fiber`, or `@react-three/drei` in the main entry chunk. Load the hero 3D topology via `React.lazy` + `Suspense` after initial paint, with a lightweight static/SVG fallback during load and under `prefers-reduced-motion`.
   * Verify `dist/assets/` after builds to confirm Three.js is not pulled into the entry chunk.
3. **Zero Layout Shift (CLS `< 0.08`):**
   * Self-host `IBM Plex Sans` and `JetBrains Mono` `.woff2` fonts in `public/fonts/` with `<link rel="preload" as="font" crossorigin>` and `font-display: swap`.
   * Reserve explicit `min-height` / aspect ratios for lazy-mounted canvases and environments.
   * Boot overlay must enter/exit via compositor `transform`/`opacity` only—never mutate layout dimensions.
4. **Bounded Canvas Work:**
   * Cap WebGL/2D canvas DPR (`Math.min(window.devicePixelRatio, 2)`).
   * Pause all canvas/animation loops via `IntersectionObserver` when scrolled offscreen or when `document.hidden` is true.
5. **No Blocking Network Calls on Load:** Do not fetch external APIs before first paint; bundle all core data locally.

---

## 4. Design Engineering & Animation Standards (`emil-design-eng`)

* **Compositor-Only Properties:** Animate only `transform`, `opacity`, and subtle `clip-path` where appropriate. Never animate `width`, `height`, `top`, `left`, `margin`, or `padding`.
* **Never Write `transition: all`:** Always specify exact properties (e.g., `transition: transform 180ms var(--ease-out), opacity 180ms var(--ease-out)`).
* **Custom Easings & Durations:**
  * UI transitions stay **under `300ms`** (`125–250ms`), using `--ease-out` (`cubic-bezier(0.23, 1, 0.32, 1)`) for entrances/exits and `--ease-in-out` for on-screen moves. Never use `ease-in` for UI responses.
  * Modals/drawers may run `200–500ms` with `--ease-drawer`; exit transitions should be slightly snappier than entrances.
* **No Animation on Keyboard Actions:** `⌘K` Command Palette open/close, `1`–`5` subsystem jumps, and terminal keystrokes must respond instantaneously (`0ms`).
* **Natural Entry & Press Feel:**
  * Never animate from `scale(0)`—start from `scale(0.95)` + `opacity: 0`.
  * Set `transform-origin` to match the trigger on popovers/tooltips (modals stay centered).
  * Interactive buttons/pills include press feedback (`:active { transform: scale(0.97); }`).
* **Touch & Hover Discipline:**
  * Gate hover transforms behind `@media (hover: hover) and (pointer: fine)`.
  * Never hijack native touch scrolling (`Lenis` active only on desktop fine pointers).

---

## 5. Accessibility & Web Interface Guidelines (`web-design-guidelines`)

* **Semantic Landmarks & Controls:** Use `<header>`, `<nav>`, `<main>`, `<section>`, `<footer>`, `<button>` for actions, and `<a href>` for navigation—never `<div onClick>` or `<span onClick>`.
* **Keyboard & Focus:**
  * Every interactive node in the transaction sandbox, scheduler trace, 3D switcher, and terminal must be reachable and operable via keyboard (`Tab`, `Enter`, `Space`, arrow keys where appropriate).
  * Visible `:focus-visible` outlines (`2px solid var(--signal-cyan)`) on all interactive controls; never remove outlines without a clear replacement.
  * Support skip-to-content link at top of page and `Escape` to close any drawer/modal/palette.
* **Screen Readers & Live State:**
  * Icon-only buttons require `aria-label`. Decorative SVGs/icons require `aria-hidden="true"`.
  * Protocol status updates, fault-injection outcomes, and copy-to-clipboard confirmations must announce via `aria-live="polite"`.
  * Maintain a complete **Plain Spec Mode** and bottom `<details>` / pre-rendered static content layer so 100% of portfolio information is accessible without running interactive visualizations.
* **Reduced Motion:** Respect `@media (prefers-reduced-motion: reduce)` in CSS and `matchMedia('(prefers-reduced-motion: reduce)')` in JS/R3F (disable boot/scroll/camera motion; preserve crisp state-change opacity cues).
* **Typography & Formatting:**
  * Use `…` (not `...`), curly quotes where prose uses quotation marks, `tabular-nums` on live counters/latencies, and `translate="no"` on code/protocol identifiers (`Multi-Paxos`, `2PC`, `sched_ext`, `PBFT`).
  * Use `Intl.DateTimeFormat` / `Intl.NumberFormat` for formatted dates/numbers.
* **Mobile & Safe Areas:**
  * Never set `user-scalable=no` or `maximum-scale=1`.
  * Use `touch-action: manipulation`, `overscroll-behavior: contain` inside modals/drawers, and `env(safe-area-inset-*)` on the fixed dock/header.
  * Ensure zero horizontal overflow (`390×844`) and zero overlapping floating elements.

---

## 6. Static GitHub Pages Deployment & Verification Gate

### GitHub Pages Constraints
* Zero server-side runtime dependencies. All routes, assets, fonts, and source excerpts must resolve cleanly from static files.
* Parameterize Vite `base` via environment variable (`VITE_BASE_PATH`) so CI deploys cleanly whether hosted at `https://abhinavchakilam24.github.io/` (`/`) or a project subpath (`/portfolio/`).
* Generate `dist/404.html` + static route HTML snapshots during build so deep links (`/transactions`, `/kernel-storage`, `/experience`, `/connect`) load without 404 flashes and remain crawlable.

### Definition of Done (Required Before Reporting Completion)
Every feature PR or milestone must pass all checks locally before final sign-off:
1. `npm run typecheck` — zero TypeScript errors.
2. `npm test` — all simulation state-machine unit tests passing.
3. `npm run build` — clean static production build; inspect `dist/assets/` to confirm Three.js remains code-split from the initial bundle.
4. **Browser & Responsive Audit:** Verify rendered app in a real browser at both `1440×900` and `390×844` (including `Plain Spec Mode`, `tx_sandbox.sys` fault injection, keyboard-only navigation, `prefers-reduced-motion`, and zero console/network errors).
