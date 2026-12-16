import { describe, expect, it } from 'vitest';
import {
  createInitialShardLedgerState,
  runShardInspectorCommand,
  stepShardLedger,
  toggleShardNodeAlive,
} from '../../src/simulations/shardLedger';
import {
  createInitialPbftState,
  runPbftInspectorCommand,
  stepPbft,
} from '../../src/simulations/pbft';

describe('ShardLedger deterministic simulation', () => {
  it('commits cross-shard transfer atomically and clears WAL & locks', () => {
    let state = createInitialShardLedgerState('cross_shard');
    for (let i = 0; i < 5; i++) {
      state = stepShardLedger(state);
    }
    expect(state.outcome).toBe('COMMITTED');
    expect(state.balances[104]).toBe(400);
    expect(state.balances[6809]).toBe(700);
    state.nodes.forEach((n) => {
      expect(n.heldLocks).toHaveLength(0);
      expect(n.walEntries).toHaveLength(0);
    });
  });

  it('aborts and executes WAL rollback if participant shard loses quorum', () => {
    let state = createInitialShardLedgerState('cross_shard');
    state = stepShardLedger(state); // coordinator prepares (debits 104 -> 400)
    expect(state.balances[104]).toBe(400);

    // Crash 2 nodes on participant cluster c3 (n7, n8) -> quorum lost
    state = toggleShardNodeAlive(state, 7);
    state = toggleShardNodeAlive(state, 8);
    state = stepShardLedger(state);

    expect(state.outcome).toBe('ABORTED_WAL_ROLLBACK');
    expect(state.balances[104]).toBe(500);
    expect(state.balances[6809]).toBe(600);
  });

  it('demonstrates 2PC blocking if coordinator loses quorum after participant prepares', () => {
    let state = createInitialShardLedgerState('cross_shard');
    state = stepShardLedger(state); // step 1: coord prepares
    state = stepShardLedger(state); // step 2: part prepares
    state = toggleShardNodeAlive(state, 1);
    state = toggleShardNodeAlive(state, 2);

    expect(state.outcome).toBe('BLOCKED_COORDINATOR_DOWN');
    // Recover n1 -> quorum restored
    state = toggleShardNodeAlive(state, 1);
    expect(state.outcome).toBe('IN_FLIGHT');
  });

  it('executes intra-shard and resharded transfers via Multi-Paxos without 2PC', () => {
    let state = createInitialShardLedgerState('skew_reshard', true);
    for (let i = 0; i < 3; i++) {
      state = stepShardLedger(state);
    }
    expect(state.outcome).toBe('COMMITTED');
    expect(state.balances[104]).toBe(400);
    expect(state.balances[6809]).toBe(700);
    expect(runShardInspectorCommand(state, 'verify')).toContain('CONSISTENT');
  });
});

describe('PBFT deterministic simulation', () => {
  it('commits with f=2 crashed backups (5/7 quorum met)', () => {
    let state = createInitialPbftState('crash_two_backups');
    for (let i = 0; i < 5; i++) {
      state = stepPbft(state);
    }
    expect(state.outcome).toBe('COMMITTED');
    expect(state.balances.A).toBe(75);
    expect(state.balances.B).toBe(125);
    expect(runPbftInspectorCommand(state, 'checkpoint')).toContain('stable=true');
  });

  it('stalls safely when 3 replicas crash (4/7 < 2f+1)', () => {
    let state = createInitialPbftState('crash_three_no_quorum');
    state = stepPbft(state);
    state = stepPbft(state);
    expect(state.outcome).toBe('STALLED_NO_QUORUM');
    expect(state.balances.A).toBe(100);
  });

  it('triggers view change on primary equivocation and commits in view 2', () => {
    let state = createInitialPbftState('primary_equivocation');
    for (let i = 0; i < 5; i++) {
      state = stepPbft(state);
    }
    expect(state.view).toBe(2);
    expect(state.primaryId).toBe(2);
    expect(state.outcome).toBe('VIEW_CHANGED_AND_COMMITTED');
    expect(runPbftInspectorCommand(state, 'view')).toContain('NEW-VIEW(v=2');
  });
});
