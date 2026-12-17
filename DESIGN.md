# DESIGN.md — `chakilam_os` Systems Portfolio Design & Architecture

> Living design specification for Abhinav Chakilam's systems-engineering portfolio (`chakilam_os`), grounded in [PORTFOLIO_CONTEXT.md](./PORTFOLIO_CONTEXT.md), [AGENTS.md](./AGENTS.md), and the `frontend-design`, `emil-design-eng`, and `web-design-guidelines` skills.

---

## 1. Product Vision & Narrative

* **Concept:** `chakilam_os` — an explorable neo-brutalist systems workstation combining a slim `30px` OS menubar, open dot-grid desktop with a floating 3D consensus core, live bash/dmesg terminal, six themed systems environments, color-coded square dock, and instant `Plain Spec Mode` + original résumé PDF access.
* **Core Pitch:** *"i build systems that agree on state, schedule fast, and don't lose data."*
* **Zero-Puzzle Rule:** Every biographical, academic, production, GitHub proof-of-work, and contact detail is immediately reachable via conventional links, `Plain Spec Mode`, the original PDF (`public/Abhinav_Chakilam_Resume.pdf`), and the bottom `$ cat readme.txt` `<details>` block.

---

## 2. Visual Identity & Typography

* **Core Tokens (`src/styles/tokens.css`):**
  * `--bg: #0b0b0c`, `--desk: #14110d`, `--ink: #f2ecdf`, `--ink-soft: #c9c1ad`, `--ink-muted: #8c8574`
  * Signal accents: `--cyan: #22d3ee`, `--green: #39d353`, `--amber: #ffb000`, `--coral: #ff4d4d`, `--mint: #38ffb0`
  * Hard neo-brutalist window framing (`2px solid`, `box-shadow: 6px 6px #000` / `7px 7px #000`) with per-world sticky `30px` `.win-bar` color bars and `</> view source` drawers.
* **Self-Hosted `.woff2` Fonts (`public/fonts/`):**
  * `JetBrains Mono` (`400`, `500`, `800`), `IBM Plex Sans` (`400`, `500`, `600`), `Archivo Black` (`400`), and `Caveat` (`600`), preloaded in `index.html` using `%BASE_URL%` for subpath-safe GitHub Pages hosting.
* **Dynamic Browser Tab Identity (`src/core/favicon.ts`):**
  * Updates `<title>` and the SVG `<link rel="icon">` accent color per active subsystem.

---

## 3. Six Systems Worlds

1. **`tty0.sys` (`HeroDesktop.tsx` + `HeroCore3D.tsx`):**
   * Dot-grid desktop with left icon shortcuts (`resume.pdf`, `tx_sandbox/`, `panic.sh` → full-screen Linux kernel panic), top-right `cluster.conf` sticky note (with interactive `[ ] sleep`), `JetBrains Mono` 800 headline, 4 green `tabular-nums` stats (`9`, `7`, `2.5+`, `1M`), live `tty0` shell (`help`, `uname -a`, `dmesg`, `projects`, `github`, `resume`, `sudo hire abhinav`, `matrix`, `open <world>`), and an open-space draggable 3D consensus core (`React.lazy` + `Suspense`, static SVG fallback under `prefers-reduced-motion`).
2. **`dmesg_edu.log` (`KernelEduWorld.tsx`):**
   * Kernel ring-buffer boot timeline (`2019` → `2027`), flippable `NODE 0 :: STONY BROOK UNIVERSITY` coursework card, and `AWS SAA-C03 · VERIFIED` stamp.
3. **`prod_cluster.tty` (`ProdTmuxWorld.tsx`):**
   * Split `tmux` production panes (`[0:amazon]` & `[1:broadridge]`) with click-to-toggle `[flow | impact]` views (keeping Amazon Payments free of proprietary/internal metrics per `PORTFOLIO_CONTEXT.md`).
4. **`tx_sandbox.ko` (`TxSandboxWorld.tsx` + `TxTopologySvg.tsx`):**
   * Flagship *"break my distributed system."* workbench backed by pure deterministic TypeScript engines (`shardLedger.ts`, `pbft.ts`) with animated SVG RPC arcs, clickable node crash/recovery, WAL rollback, PBFT primary equivocation view changes, CLI inspector (`db`, `log`, `status`, `view`, `verify`, `reshard plan`, `checkpoint`), verbatim Java source excerpts (`</> 2PC Java`, `WAL Java`, `Equivocation Java`), recorded SmallBank CSV metrics, and direct GitHub file links.
5. **`sched_scope.ko` (`KernelWorld.tsx`):**
   * `sched_ext` (`bwb.ts`, grounded in `bounded-wakeup-scheduler/include/bwb_policy.h`) interactive 100 ms dispatch waveform, clearly labeled conceptual SecArch 3-node archival probe (`sbu-fsl/secarch-integrity` is private), and a `GITHUB :: PROOF OF WORK` repository matrix.
6. **`ssh_connect.sh` (`SshConnectWorld.tsx`):**
   * `ssh abhinav@chakilam.sys` handoff panel with Original Résumé PDF download, Copy Email, GitHub, LinkedIn, Plain Spec, and interactive `PING HANDSHAKE`.

---

## 4. Dual-Layer Navigation, Performance & Deployment

* **Navigation:** `30px` top menubar (`fps`/`ms` toggle, `secrets X/6`, `Plain Spec`, `sfx`, `⌘K`, live `EST` clock), centered 6-icon square dock (`1`–`6` hotkeys), `popstate` browser back/forward sync, and `⌘K` Command Palette (`0ms` open/close).
* **Single Clock & Code Splitting:** GSAP + Lenis (desktop fine-pointer wheel only) in `src/core/ticker.ts`; `HeroCore3D` (`three` + `@react-three/fiber` + `@react-three/drei`) strictly isolated from the initial entry chunk.
* **GitHub Pages Static Pipeline:** `VITE_BASE_PATH`-parameterized Vite build + `scripts/postbuild.mjs` (`dist/404.html` + `/education`, `/experience`, `/transactions`, `/kernel-storage`, `/connect` snapshots) + `.github/workflows/deploy.yml`.
