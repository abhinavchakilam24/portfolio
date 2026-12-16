import { describe, expect, it } from 'vitest';
import { simulateBwbTimeline } from '../../src/simulations/bwb';

describe('Bounded Wakeup Boosting policy simulation', () => {
  it('reduces wake-to-run wait compared to fair-only under background contention', () => {
    const fairOnly = simulateBwbTimeline({
      mode: 'fair-only',
      backgroundWorkers: 4,
      wakeupBurstMs: 2,
      budgetMs: 20,
    });
    const boundedOverride = simulateBwbTimeline({
      mode: 'bounded-override',
      backgroundWorkers: 4,
      wakeupBurstMs: 2,
      budgetMs: 20,
    });

    expect(boundedOverride.p95WakeToRunMs).toBeLessThanOrEqual(fairOnly.p95WakeToRunMs);
    expect(boundedOverride.budgetConsumedMs).toBeLessThanOrEqual(20);
    expect(boundedOverride.backgroundThroughputPct).toBeGreaterThan(85);
  });

  it('caps boost consumption strictly within configured period budget', () => {
    const tinyBudget = simulateBwbTimeline({
      mode: 'bounded',
      backgroundWorkers: 4,
      wakeupBurstMs: 4,
      budgetMs: 4,
    });

    expect(tinyBudget.budgetConsumedMs).toBeLessThanOrEqual(4);
    expect(tinyBudget.slices.every((s) => s.creditRemainingMs >= 0)).toBe(true);
  });
});
