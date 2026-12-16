// Pure deterministic policy simulator grounded in include/bwb_policy.h (bounded-wakeup-scheduler).
// Zero React, DOM, Canvas, or Three.js dependencies.

export type BwbMode = 'fair-only' | 'bounded-override' | 'bounded' | 'uncapped';

export interface BwbConfig {
  mode: BwbMode;
  backgroundWorkers: number; // 1..4 CPU-bound corunners
  wakeupBurstMs: number;     // 1..4 ms interactive burst
  budgetMs: number;          // shared boost budget per 100 ms period (default 20 ms)
  horizonMs?: number;        // default 100 ms single period window
}

export interface BwbSlice {
  id: string;
  task: string;
  kind: 'interactive' | 'background';
  episode: 'FAIR' | 'BOOST';
  startMs: number;
  endMs: number;
  creditRemainingMs: number;
  preemptedFair: boolean;
}

export interface BwbResult {
  config: BwbConfig;
  slices: BwbSlice[];
  wakeEvents: Array<{ wakeMs: number; startMs: number; waitMs: number; boosted: boolean }>;
  avgWakeToRunMs: number;
  p95WakeToRunMs: number;
  backgroundThroughputPct: number;
  interactiveCompletionMs: number;
  budgetConsumedMs: number;
}

const SLICE_MS = 4;
const PERIOD_MS = 100;
const GRANT_FLOOR_MS = 1;

export function simulateBwbTimeline(rawConfig: BwbConfig): BwbResult {
  const mode = rawConfig.mode;
  const backgroundWorkers = Math.max(1, Math.min(4, Math.round(rawConfig.backgroundWorkers)));
  const wakeupBurstMs = Math.max(1, Math.min(4, rawConfig.wakeupBurstMs));
  const budgetMs = Math.max(2, Math.min(40, rawConfig.budgetMs));
  const horizonMs = rawConfig.horizonMs ?? PERIOD_MS;

  // Interactive task wakes at t=10, 35, 60, 85 ms
  const wakeSchedule = [10, 35, 60, 85].filter((t) => t < horizonMs);
  let nextWakeIdx = 0;

  let t = 0;
  let creditMs = budgetMs;
  const bgVruntime = Array.from({ length: backgroundWorkers }, () => 0);
  let interactiveVruntime = 0;
  let interactivePendingRemaining = 0;
  let interactiveWakeAt: number | null = null;
  let currentBgIdx = 0;

  const slices: BwbSlice[] = [];
  const wakeEvents: BwbResult['wakeEvents'] = [];

  while (t < horizonMs) {
    // Trigger scheduled wakeup if due
    while (nextWakeIdx < wakeSchedule.length && wakeSchedule[nextWakeIdx]! <= t) {
      if (interactivePendingRemaining <= 0) {
        interactivePendingRemaining = wakeupBurstMs;
        interactiveWakeAt = wakeSchedule[nextWakeIdx]!;
      }
      nextWakeIdx += 1;
    }

    const nextWakeTime = nextWakeIdx < wakeSchedule.length ? wakeSchedule[nextWakeIdx]! : horizonMs;

    if (interactivePendingRemaining > 0) {
      // Interactive candidate present alongside background workers
      const minBgVr = Math.min(...bgVruntime);
      const fairWinnerIsInteractive = interactiveVruntime <= minBgVr;
      const prefersWakeup = mode !== 'fair-only';
      const isBounded = mode === 'bounded-override' || mode === 'bounded';

      let canBoost = false;
      let grantMs = Math.min(SLICE_MS, interactivePendingRemaining);

      if (prefersWakeup) {
        if (mode === 'bounded-override' && fairWinnerIsInteractive) {
          // Fair winner gets ordinary slice without spending override credit
          canBoost = false;
        } else if (!isBounded) {
          canBoost = true;
        } else {
          const periodLeft = Math.max(0, PERIOD_MS - (t % PERIOD_MS));
          grantMs = Math.min(grantMs, creditMs, periodLeft);
          if (creditMs >= GRANT_FLOOR_MS && grantMs >= GRANT_FLOOR_MS) {
            canBoost = true;
          }
        }
      }

      if (canBoost || fairWinnerIsInteractive) {
        const effectiveSlice = canBoost ? grantMs : Math.min(SLICE_MS, interactivePendingRemaining);
        const runMs = Math.min(effectiveSlice, interactivePendingRemaining, horizonMs - t);
        const startMs = t;
        const endMs = t + runMs;
        const spentCredit = canBoost && isBounded ? runMs : 0;
        creditMs = Math.max(0, creditMs - spentCredit);
        interactiveVruntime += runMs;
        interactivePendingRemaining -= runMs;

        if (interactiveWakeAt !== null) {
          wakeEvents.push({
            wakeMs: interactiveWakeAt,
            startMs,
            waitMs: Number((startMs - interactiveWakeAt).toFixed(2)),
            boosted: canBoost,
          });
          interactiveWakeAt = null;
        }

        slices.push({
          id: `s-${slices.length}`,
          task: 'interactive',
          kind: 'interactive',
          episode: canBoost ? 'BOOST' : 'FAIR',
          startMs,
          endMs,
          creditRemainingMs: creditMs,
          preemptedFair: canBoost && !fairWinnerIsInteractive,
        });
        t = endMs;
        continue;
      }
    }

    // Pick lowest vruntime background worker
    let chosenIdx = currentBgIdx;
    let lowest = bgVruntime[0]!;
    for (let i = 0; i < backgroundWorkers; i++) {
      if (bgVruntime[i]! < lowest) {
        lowest = bgVruntime[i]!;
        chosenIdx = i;
      }
    }
    currentBgIdx = chosenIdx;

    // Run until end of slice, horizon, or preemption by wakeup
    const sliceEnd = Math.min(t + SLICE_MS, horizonMs);
    const preemptsOnWake = mode !== 'fair-only' && nextWakeTime < sliceEnd && nextWakeTime > t;
    const boundedCanPreempt =
      mode === 'uncapped' ||
      (mode !== 'fair-only' && creditMs >= GRANT_FLOOR_MS);

    const endMs = preemptsOnWake && boundedCanPreempt ? nextWakeTime : sliceEnd;
    const runMs = endMs - t;
    bgVruntime[chosenIdx]! += runMs;

    slices.push({
      id: `s-${slices.length}`,
      task: `bg-${chosenIdx}`,
      kind: 'background',
      episode: 'FAIR',
      startMs: t,
      endMs,
      creditRemainingMs: creditMs,
      preemptedFair: false,
    });
    t = endMs;
  }

  const waits = wakeEvents.map((w) => w.waitMs).sort((a, b) => a - b);
  const avgWakeToRunMs = waits.length
    ? Number((waits.reduce((sum, w) => sum + w, 0) / waits.length).toFixed(2))
    : 0;
  const p95Idx = waits.length ? Math.min(waits.length - 1, Math.floor(0.95 * (waits.length - 1))) : 0;
  const p95WakeToRunMs = waits.length ? waits[p95Idx]! : 0;

  const bgTotalMs = slices
    .filter((s) => s.kind === 'background')
    .reduce((acc, s) => acc + (s.endMs - s.startMs), 0);
  const backgroundThroughputPct = Number(((bgTotalMs / horizonMs) * 100).toFixed(1));
  const interactiveCompletionMs = Number((avgWakeToRunMs + wakeupBurstMs).toFixed(2));

  return {
    config: { mode, backgroundWorkers, wakeupBurstMs, budgetMs, horizonMs },
    slices,
    wakeEvents,
    avgWakeToRunMs,
    p95WakeToRunMs,
    backgroundThroughputPct,
    interactiveCompletionMs,
    budgetConsumedMs: Number((budgetMs - creditMs).toFixed(2)),
  };
}
