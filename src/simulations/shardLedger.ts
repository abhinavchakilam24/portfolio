// Pure deterministic state machine for ShardLedger (Multi-Paxos + 2PC).
// Zero React, DOM, Canvas, or Three.js dependencies.

export type ShardClusterId = 'c1' | 'c2' | 'c3';

export type PaxosPhase = 'NONE' | 'ACCEPTED' | 'COMMITTED' | 'EXECUTED';

export type TwoPcStage =
  | 'TWO_PC_NONE'
  | 'TWO_PC_PREPARE'
  | 'TWO_PC_COMMIT'
  | 'TWO_PC_ABORT';

export type ShardTxScenario = 'cross_shard' | 'intra_shard' | 'skew_reshard';

export type ShardLedgerOutcome =
  | 'IDLE'
  | 'IN_FLIGHT'
  | 'COMMITTED'
  | 'ABORTED_WAL_ROLLBACK'
  | 'BLOCKED_COORDINATOR_DOWN';

export interface ShardNode {
  id: number;
  label: string;
  cluster: ShardClusterId;
  alive: boolean;
  role: 'LEADER' | 'FOLLOWER';
  ballotRound: number;
  commitIndex: number;
  executedIndex: number;
  heldLocks: string[];
  walEntries: Array<{ txnId: string; accountId: number; oldBalance: number }>;
  log: Array<{
    seq: number;
    ballot: string;
    txLabel: string;
    stage: TwoPcStage;
    phase: PaxosPhase;
  }>;
}

export interface ShardMessagePacket {
  id: string;
  from: string;
  to: string;
  kind:
    | 'PAXOS_PREPARE'
    | 'PAXOS_PROMISE'
    | 'PAXOS_NEW_VIEW'
    | 'PAXOS_ACCEPT'
    | 'PAXOS_COMMIT'
    | 'TWO_PC_PREPARE'
    | 'TWO_PC_PREPARED'
    | 'TWO_PC_COMMIT'
    | 'TWO_PC_ABORT';
  label: string;
  status: 'delivered' | 'dropped' | 'active';
}

export interface ShardLedgerState {
  scenario: ShardTxScenario;
  stepIndex: number;
  maxSteps: number;
  phaseTitle: string;
  plainExplanation: string;
  outcome: ShardLedgerOutcome;
  resharded: boolean;
  txnId: string;
  senderAccount: number;
  receiverAccount: number;
  amount: number;
  balances: Record<number, number>;
  accountShardOverrides: Record<number, ShardClusterId>;
  nodes: ShardNode[];
  messages: ShardMessagePacket[];
  viewHistory: Array<{ cluster: ShardClusterId; round: number; leaderId: number; reason: string }>;
  events: string[];
}

const INITIAL_BALANCES: Record<number, number> = {
  104: 500,
  108: 350,
  3042: 400,
  6809: 600,
};

export function shardForAccount(
  accountId: number,
  overrides: Record<number, ShardClusterId> = {},
): ShardClusterId {
  const over = overrides[accountId];
  if (over) return over;
  if (accountId >= 1 && accountId <= 3000) return 'c1';
  if (accountId >= 3001 && accountId <= 6000) return 'c2';
  return 'c3';
}

function makeInitialNodes(): ShardNode[] {
  const clusters: ShardClusterId[] = ['c1', 'c1', 'c1', 'c2', 'c2', 'c2', 'c3', 'c3', 'c3'];
  return clusters.map((cluster, idx) => {
    const id = idx + 1;
    const isDefaultLeader = id === 1 || id === 4 || id === 7;
    return {
      id,
      label: `n${id}`,
      cluster,
      alive: true,
      role: isDefaultLeader ? 'LEADER' : 'FOLLOWER',
      ballotRound: 1,
      commitIndex: 0,
      executedIndex: 0,
      heldLocks: [],
      walEntries: [],
      log: [],
    };
  });
}

export function createInitialShardLedgerState(
  scenario: ShardTxScenario = 'cross_shard',
  resharded = false,
): ShardLedgerState {
  const senderAccount = 104;
  const receiverAccount = scenario === 'intra_shard' ? 108 : 6809;
  const amount = scenario === 'intra_shard' ? 75 : 100;
  const overrides: Record<number, ShardClusterId> =
    scenario === 'skew_reshard' && resharded ? { 6809: 'c1' } : {};

  return {
    scenario,
    stepIndex: 0,
    maxSteps: scenario === 'intra_shard' ? 3 : scenario === 'skew_reshard' && resharded ? 3 : 5,
    phaseTitle: 'Ready to submit transaction',
    plainExplanation:
      scenario === 'intra_shard'
        ? `Transfer $${amount} from Account ${senderAccount} (c1) to Account ${receiverAccount} (c1). Both keys live on Shard c1, so Multi-Paxos handles it without 2PC.`
        : scenario === 'skew_reshard' && resharded
          ? `Offline ReshardPlanner co-located hot account ${receiverAccount} into c1. Now ${senderAccount} → ${receiverAccount} executes as a fast intra-shard Multi-Paxos transaction.`
          : `Transfer $${amount} from Account ${senderAccount} (c1) to Account ${receiverAccount} (c3). Shard c1 acts as 2PC Coordinator and Shard c3 as Participant.`,
    outcome: 'IDLE',
    resharded,
    txnId: 'cli-A:1001',
    senderAccount,
    receiverAccount,
    amount,
    balances: { ...INITIAL_BALANCES },
    accountShardOverrides: overrides,
    nodes: makeInitialNodes(),
    messages: [],
    viewHistory: [
      { cluster: 'c1', round: 1, leaderId: 1, reason: 'initial leader' },
      { cluster: 'c2', round: 1, leaderId: 4, reason: 'initial leader' },
      { cluster: 'c3', round: 1, leaderId: 7, reason: 'initial leader' },
    ],
    events: ['Cluster initialized: 9 nodes across c1 (n1..n3), c2 (n4..n6), c3 (n7..n9).'],
  };
}

function getClusterNodes(nodes: ShardNode[], cluster: ShardClusterId): ShardNode[] {
  return nodes.filter((n) => n.cluster === cluster);
}

function ensureClusterLeader(
  state: ShardLedgerState,
  cluster: ShardClusterId,
): { leader: ShardNode | null; quorumAlive: number; electedNew: boolean } {
  const members = getClusterNodes(state.nodes, cluster);
  const alive = members.filter((m) => m.alive);
  if (alive.length < 2) {
    members.forEach((m) => {
      if (!m.alive) m.role = 'FOLLOWER';
    });
    return { leader: null, quorumAlive: alive.length, electedNew: false };
  }

  const currentLeader = alive.find((m) => m.role === 'LEADER');
  if (currentLeader) {
    return { leader: currentLeader, quorumAlive: alive.length, electedNew: false };
  }

  // Elect lowest alive node ID in cluster (Prepare -> Promise -> NewView)
  members.forEach((m) => {
    m.role = 'FOLLOWER';
  });
  const nextLeader = alive[0]!;
  nextLeader.role = 'LEADER';
  const nextRound = Math.max(...members.map((m) => m.ballotRound)) + 1;
  members.forEach((m) => {
    if (m.alive) m.ballotRound = nextRound;
  });
  state.viewHistory.push({
    cluster,
    round: nextRound,
    leaderId: nextLeader.id,
    reason: 'leader failover election (2/3 quorum)',
  });
  return { leader: nextLeader, quorumAlive: alive.length, electedNew: true };
}

export function toggleShardNodeAlive(state: ShardLedgerState, nodeId: number): ShardLedgerState {
  const next = structuredClone(state);
  const node = next.nodes.find((n) => n.id === nodeId);
  if (!node) return state;

  node.alive = !node.alive;
  if (!node.alive) {
    node.role = 'FOLLOWER';
    next.events.push(`[FAULT] Node n${node.id} (${node.cluster}) crashed.`);
  } else {
    next.events.push(`[RECOVER] Node n${node.id} (${node.cluster}) rejoined cluster.`);
  }

  // Check if a crashed coordinator blocks an in-flight prepared cross-shard transaction
  if (
    next.outcome === 'IN_FLIGHT' &&
    next.stepIndex >= 2 &&
    next.scenario !== 'intra_shard' &&
    !(next.scenario === 'skew_reshard' && next.resharded)
  ) {
    const coordShard = shardForAccount(next.senderAccount, next.accountShardOverrides);
    const coordAlive = getClusterNodes(next.nodes, coordShard).filter((n) => n.alive).length;
    if (coordAlive < 2) {
      next.outcome = 'BLOCKED_COORDINATOR_DOWN';
      next.phaseTitle = '2PC Blocked — Coordinator Quorum Lost';
      next.plainExplanation = `Coordinator shard ${coordShard} dropped below quorum (${coordAlive}/3 alive) after participant prepared. Participant holds lock on ${next.receiverAccount} until ${coordShard} recovers.`;
      next.events.push(
        `[2PC BLOCKED] ${coordShard} lost quorum mid-2PC; participant holds lock on acct ${next.receiverAccount}.`,
      );
    }
  } else if (next.outcome === 'BLOCKED_COORDINATOR_DOWN') {
    const coordShard = shardForAccount(next.senderAccount, next.accountShardOverrides);
    const coordAlive = getClusterNodes(next.nodes, coordShard).filter((n) => n.alive).length;
    if (coordAlive >= 2) {
      ensureClusterLeader(next, coordShard);
      next.outcome = 'IN_FLIGHT';
      next.phaseTitle = 'Coordinator Quorum Restored — Resuming 2PC';
      next.plainExplanation = `Coordinator shard ${coordShard} recovered quorum (${coordAlive}/3) and can now drive Commit/Abort to completion.`;
      next.events.push(`[RECOVER] Coordinator shard ${coordShard} restored quorum; ready to resume 2PC.`);
    }
  }

  return next;
}

export function stepShardLedger(state: ShardLedgerState): ShardLedgerState {
  if (
    state.outcome === 'COMMITTED' ||
    state.outcome === 'ABORTED_WAL_ROLLBACK' ||
    state.outcome === 'BLOCKED_COORDINATOR_DOWN'
  ) {
    return state;
  }

  const next = structuredClone(state);
  const coordCluster = shardForAccount(next.senderAccount, next.accountShardOverrides);
  const partCluster = shardForAccount(next.receiverAccount, next.accountShardOverrides);
  const isIntraShard = coordCluster === partCluster;
  const txLabel = `(${next.senderAccount} -> ${next.receiverAccount}, $${next.amount})`;

  if (isIntraShard) {
    // Pure Multi-Paxos path (TWO_PC_NONE)
    if (next.stepIndex === 0) {
      const res = ensureClusterLeader(next, coordCluster);
      if (!res.leader) {
        next.outcome = 'ABORTED_WAL_ROLLBACK';
        next.phaseTitle = `Aborted — ${coordCluster} Quorum Unavailable`;
        next.plainExplanation = `Only ${res.quorumAlive}/3 nodes alive in ${coordCluster}; Multi-Paxos requires a majority (2/3) to accept entries.`;
        next.events.push(`[ABORT] ${coordCluster} has ${res.quorumAlive}/3 nodes; cannot reach Paxos quorum.`);
        return next;
      }
      next.stepIndex = 1;
      next.outcome = 'IN_FLIGHT';
      next.phaseTitle = `Step 1/3 · ${res.leader.label} broadcasts Accept (Multi-Paxos)`;
      next.plainExplanation = res.electedNew
        ? `Previous leader was down, so ${res.leader.label} won ballot b=${res.leader.ballotRound} via NewView and replicated ${txLabel} inside ${coordCluster}.`
        : `Intra-shard transfer skips 2PC entirely. Leader ${res.leader.label} replicates ${txLabel} to ${coordCluster} followers via Accept.`;

      const followers = getClusterNodes(next.nodes, coordCluster).filter((n) => n.id !== res.leader!.id);
      next.messages = followers.map((f) => ({
        id: `acc-${f.id}`,
        from: res.leader!.label,
        to: f.label,
        kind: 'PAXOS_ACCEPT',
        label: `Accept(b=${res.leader!.ballotRound}, s=1, NONE)`,
        status: f.alive ? 'delivered' : 'dropped',
      }));
      getClusterNodes(next.nodes, coordCluster).forEach((n) => {
        if (n.alive) {
          n.log.push({
            seq: 1,
            ballot: `(${res.leader!.ballotRound},${res.leader!.id})`,
            txLabel,
            stage: 'TWO_PC_NONE',
            phase: 'ACCEPTED',
          });
        }
      });
      next.events.push(`[PAXOS] ${res.leader.label} sent Accept(s=1, TWO_PC_NONE) to ${coordCluster}.`);
      return next;
    }

    if (next.stepIndex === 1) {
      const res = ensureClusterLeader(next, coordCluster);
      if (!res.leader) {
        next.outcome = 'ABORTED_WAL_ROLLBACK';
        next.phaseTitle = `Aborted — ${coordCluster} Lost Quorum`;
        next.plainExplanation = `Shard ${coordCluster} dropped below 2/3 alive before commit quorum formed.`;
        return next;
      }
      next.stepIndex = 2;
      next.phaseTitle = `Step 2/3 · Quorum Accepted → Commit Broadcast`;
      next.plainExplanation = `Majority (${res.quorumAlive}/3) accepted s=1. ${res.leader.label} commits the entry across ${coordCluster}.`;
      getClusterNodes(next.nodes, coordCluster).forEach((n) => {
        if (n.alive) {
          n.commitIndex = 1;
          const entry = n.log.find((l) => l.seq === 1);
          if (entry) entry.phase = 'COMMITTED';
        }
      });
      next.messages = getClusterNodes(next.nodes, coordCluster)
        .filter((n) => n.id !== res.leader!.id)
        .map((f) => ({
          id: `com-${f.id}`,
          from: res.leader!.label,
          to: f.label,
          kind: 'PAXOS_COMMIT',
          label: 'Commit(s=1)',
          status: f.alive ? 'delivered' : 'dropped',
        }));
      next.events.push(`[PAXOS] ${coordCluster} committed s=1.`);
      return next;
    }

    next.stepIndex = 3;
    next.outcome = 'COMMITTED';
    next.balances[next.senderAccount] = (next.balances[next.senderAccount] ?? 0) - next.amount;
    next.balances[next.receiverAccount] = (next.balances[next.receiverAccount] ?? 0) + next.amount;
    getClusterNodes(next.nodes, coordCluster).forEach((n) => {
      if (n.alive) {
        n.executedIndex = 1;
        const entry = n.log.find((l) => l.seq === 1);
        if (entry) entry.phase = 'EXECUTED';
      }
    });
    next.messages = [];
    next.phaseTitle = 'Committed (Intra-Shard Multi-Paxos)';
    next.plainExplanation = `Executed atomically on ${coordCluster}: Acct ${next.senderAccount} = $${next.balances[next.senderAccount]}, Acct ${next.receiverAccount} = $${next.balances[next.receiverAccount]}. Zero 2PC overhead.`;
    next.events.push(`[COMMIT] Executed intra-shard transfer ${txLabel}.`);
    return next;
  }

  // Cross-shard Multi-Paxos + 2PC path
  if (next.stepIndex === 0) {
    const coord = ensureClusterLeader(next, coordCluster);
    if (!coord.leader) {
      next.outcome = 'ABORTED_WAL_ROLLBACK';
      next.phaseTitle = `Aborted — Coordinator ${coordCluster} Lacks Quorum`;
      next.plainExplanation = `Coordinator shard ${coordCluster} only has ${coord.quorumAlive}/3 nodes alive; cannot log TWO_PC_PREPARE.`;
      next.events.push(`[ABORT] ${coordCluster} lacks Paxos quorum (${coord.quorumAlive}/3).`);
      return next;
    }
    next.stepIndex = 1;
    next.outcome = 'IN_FLIGHT';
    next.phaseTitle = `Step 1/5 · Coordinator ${coord.leader.label} Logs TWO_PC_PREPARE & Debits WAL`;
    next.plainExplanation = `${coord.leader.label} locks Account ${next.senderAccount}, writes undo state to MapDB WAL, and replicates TWO_PC_PREPARE across ${coordCluster}.`;

    const oldSenderBal = next.balances[next.senderAccount] ?? 0;
    next.balances[next.senderAccount] = oldSenderBal - next.amount;
    getClusterNodes(next.nodes, coordCluster).forEach((n) => {
      if (n.alive) {
        n.heldLocks.push(String(next.senderAccount));
        n.walEntries.push({
          txnId: next.txnId,
          accountId: next.senderAccount,
          oldBalance: oldSenderBal,
        });
        n.commitIndex = 1;
        n.log.push({
          seq: 1,
          ballot: `(${coord.leader!.ballotRound},${coord.leader!.id})`,
          txLabel,
          stage: 'TWO_PC_PREPARE',
          phase: 'COMMITTED',
        });
      }
    });
    next.messages = getClusterNodes(next.nodes, coordCluster)
      .filter((n) => n.id !== coord.leader!.id)
      .map((f) => ({
        id: `c-prep-${f.id}`,
        from: coord.leader!.label,
        to: f.label,
        kind: 'PAXOS_ACCEPT',
        label: 'Accept(TWO_PC_PREPARE)',
        status: f.alive ? 'delivered' : 'dropped',
      }));
    next.events.push(
      `[2PC PREPARE] ${coord.leader.label} locked ${next.senderAccount}, wrote WAL(old=$${oldSenderBal}), replicated PREPARE.`,
    );
    return next;
  }

  if (next.stepIndex === 1) {
    const coord = ensureClusterLeader(next, coordCluster);
    const part = ensureClusterLeader(next, partCluster);

    if (!coord.leader) {
      next.outcome = 'BLOCKED_COORDINATOR_DOWN';
      next.phaseTitle = '2PC Blocked — Coordinator Lost Quorum';
      next.plainExplanation = `Coordinator shard ${coordCluster} dropped below quorum before dispatching TwoPcPrepare to ${partCluster}.`;
      return next;
    }

    if (!part.leader) {
      // Participant cannot prepare -> Coordinator executes WAL rollback!
      next.stepIndex = 3;
      next.outcome = 'ABORTED_WAL_ROLLBACK';
      const oldSenderBal =
        getClusterNodes(next.nodes, coordCluster).find((n) => n.alive)?.walEntries[0]?.oldBalance ??
        INITIAL_BALANCES[next.senderAccount]!;
      next.balances[next.senderAccount] = oldSenderBal;
      getClusterNodes(next.nodes, coordCluster).forEach((n) => {
        n.heldLocks = [];
        n.walEntries = [];
        if (n.alive) {
          n.commitIndex = 2;
          n.executedIndex = 2;
          n.log.push({
            seq: 2,
            ballot: `(${coord.leader!.ballotRound},${coord.leader!.id})`,
            txLabel,
            stage: 'TWO_PC_ABORT',
            phase: 'EXECUTED',
          });
        }
      });
      next.messages = [
        {
          id: '2pc-prep-fail',
          from: coord.leader.label,
          to: partCluster,
          kind: 'TWO_PC_ABORT',
          label: 'TwoPcPrepare -> NO QUORUM -> walOnAbort()',
          status: 'dropped',
        },
      ];
      next.phaseTitle = `Aborted via WAL Rollback — Participant ${partCluster} Unavailable`;
      next.plainExplanation = `Participant ${partCluster} had only ${part.quorumAlive}/3 nodes alive and could not replicate TWO_PC_PREPARE. Coordinator logged TWO_PC_ABORT and ran walOnAbort() to restore Account ${next.senderAccount} to $${oldSenderBal}.`;
      next.events.push(
        `[ABORT + WAL UNDO] ${partCluster} failed prepare (${part.quorumAlive}/3 alive). Restored acct ${next.senderAccount}=$${oldSenderBal}.`,
      );
      return next;
    }

    next.stepIndex = 2;
    next.phaseTitle = `Step 2/5 · Participant ${part.leader.label} Replicates Prepare & Votes PREPARED`;
    next.plainExplanation = `${coord.leader.label} sent TwoPcPrepare to ${part.leader.label}. ${partCluster} locked Account ${next.receiverAccount}, wrote WAL, replicated TWO_PC_PREPARE, and replied prepared=true.`;
    const oldRecvBal = next.balances[next.receiverAccount] ?? 0;
    next.balances[next.receiverAccount] = oldRecvBal + next.amount;
    getClusterNodes(next.nodes, partCluster).forEach((n) => {
      if (n.alive) {
        n.heldLocks.push(String(next.receiverAccount));
        n.walEntries.push({
          txnId: next.txnId,
          accountId: next.receiverAccount,
          oldBalance: oldRecvBal,
        });
        n.commitIndex = 1;
        n.log.push({
          seq: 1,
          ballot: `(${part.leader!.ballotRound},${part.leader!.id})`,
          txLabel,
          stage: 'TWO_PC_PREPARE',
          phase: 'COMMITTED',
        });
      }
    });
    next.messages = [
      {
        id: '2pc-prep',
        from: coord.leader.label,
        to: part.leader.label,
        kind: 'TWO_PC_PREPARE',
        label: `TwoPcPrepare(${next.txnId})`,
        status: 'delivered',
      },
      {
        id: '2pc-prepped',
        from: part.leader.label,
        to: coord.leader.label,
        kind: 'TWO_PC_PREPARED',
        label: 'TwoPcPreparedReply(prepared=true)',
        status: 'delivered',
      },
    ];
    next.events.push(
      `[2PC PREPARED] ${part.leader.label} replicated PREPARE on ${partCluster} and voted YES.`,
    );
    return next;
  }

  if (next.stepIndex === 2) {
    const coord = ensureClusterLeader(next, coordCluster);
    if (!coord.leader) {
      next.outcome = 'BLOCKED_COORDINATOR_DOWN';
      next.phaseTitle = '2PC Blocked — Coordinator Quorum Lost Before Decision';
      next.plainExplanation = `Participant ${partCluster} is PREPARED and holds a lock on Account ${next.receiverAccount}, but coordinator ${coordCluster} lost quorum before logging TWO_PC_COMMIT.`;
      next.events.push(`[2PC BLOCKED] Coordinator ${coordCluster} unavailable after participant vote.`);
      return next;
    }

    next.stepIndex = 3;
    next.phaseTitle = `Step 3/5 · Coordinator Decides COMMIT (Paxos Durable)`;
    next.plainExplanation = `Both shards prepared. ${coord.leader.label} replicates TWO_PC_COMMIT on ${coordCluster} and clears the coordinator WAL record.`;
    getClusterNodes(next.nodes, coordCluster).forEach((n) => {
      if (n.alive) {
        n.heldLocks = [];
        n.walEntries = [];
        n.commitIndex = 2;
        n.executedIndex = 2;
        n.log.push({
          seq: 2,
          ballot: `(${coord.leader!.ballotRound},${coord.leader!.id})`,
          txLabel,
          stage: 'TWO_PC_COMMIT',
          phase: 'EXECUTED',
        });
      }
    });
    next.messages = getClusterNodes(next.nodes, coordCluster)
      .filter((n) => n.id !== coord.leader!.id)
      .map((f) => ({
        id: `c-com-${f.id}`,
        from: coord.leader!.label,
        to: f.label,
        kind: 'PAXOS_COMMIT',
        label: 'Accept/Commit(TWO_PC_COMMIT)',
        status: f.alive ? 'delivered' : 'dropped',
      }));
    next.events.push(`[2PC DECISION] ${coord.leader.label} durably committed ${next.txnId} on ${coordCluster}.`);
    return next;
  }

  if (next.stepIndex === 3) {
    const coord = ensureClusterLeader(next, coordCluster);
    const part = ensureClusterLeader(next, partCluster);
    if (!part.leader) {
      next.phaseTitle = `Step 4/5 · Waiting for Participant ${partCluster} Quorum to Finalize Commit`;
      next.plainExplanation = `Coordinator decision is durable COMMIT, so the transaction will commit once ${partCluster} regains 2/3 nodes to replicate TWO_PC_COMMIT.`;
      next.events.push(`[RETRY] ${partCluster} below quorum; coordinator keeps retrying TwoPcCommit.`);
      return next;
    }

    next.stepIndex = 4;
    next.phaseTitle = `Step 4/5 · Participant ${part.leader.label} Logs TWO_PC_COMMIT`;
    next.plainExplanation = `${part.leader.label} replicates TWO_PC_COMMIT across ${partCluster}, releases locks, and purges its WAL undo entry.`;
    getClusterNodes(next.nodes, partCluster).forEach((n) => {
      if (n.alive) {
        n.heldLocks = [];
        n.walEntries = [];
        n.commitIndex = 2;
        n.executedIndex = 2;
        n.log.push({
          seq: 2,
          ballot: `(${part.leader!.ballotRound},${part.leader!.id})`,
          txLabel,
          stage: 'TWO_PC_COMMIT',
          phase: 'EXECUTED',
        });
      }
    });
    next.messages = [
      {
        id: '2pc-com-rpc',
        from: coord.leader ? coord.leader.label : coordCluster,
        to: part.leader.label,
        kind: 'TWO_PC_COMMIT',
        label: `TwoPcCommit(${next.txnId})`,
        status: 'delivered',
      },
    ];
    next.events.push(`[2PC COMMIT] ${part.leader.label} replicated TWO_PC_COMMIT and released locks.`);
    return next;
  }

  next.stepIndex = 5;
  next.outcome = 'COMMITTED';
  next.messages = [];
  next.phaseTitle = 'Committed Atomically Across Shards';
  next.plainExplanation = `Cross-shard transfer complete: Acct ${next.senderAccount} = $${next.balances[next.senderAccount]}, Acct ${next.receiverAccount} = $${next.balances[next.receiverAccount]}. WAL records cleared and locks released.`;
  next.events.push(`[DONE] Cross-shard transaction ${next.txnId} committed cleanly.`);
  return next;
}

export function runShardInspectorCommand(state: ShardLedgerState, rawCmd: string): string {
  const cmd = rawCmd.trim().toLowerCase();
  if (cmd === 'db') {
    return Object.entries(state.balances)
      .map(([acct, bal]) => {
        const shard = shardForAccount(Number(acct), state.accountShardOverrides);
        return `acct ${acct} [${shard}]: $${bal}`;
      })
      .join('\n');
  }
  if (cmd === 'view') {
    return state.viewHistory
      .map((v) => `${v.cluster} :: ballot=(${v.round}, n${v.leaderId}) — ${v.reason}`)
      .join('\n');
  }
  if (cmd === 'log') {
    return state.nodes
      .map((n) => {
        const entries =
          n.log.length === 0
            ? 'empty'
            : n.log.map((e) => `s=${e.seq} ${e.stage} [${e.phase}]`).join(', ');
        return `${n.label} (${n.cluster}, ${n.alive ? n.role : 'DOWN'}): ${entries}`;
      })
      .join('\n');
  }
  if (cmd.startsWith('status')) {
    const parts = cmd.split(/\s+/);
    const seq = Number(parts[1] || '1');
    return state.nodes
      .map((n) => {
        const e = n.log.find((item) => item.seq === seq);
        return `${n.label} (${n.cluster}): ${e ? e.phase : 'NONE'}`;
      })
      .join('\n');
  }
  if (cmd === 'verify') {
    const clusters: ShardClusterId[] = ['c1', 'c2', 'c3'];
    return clusters
      .map((c) => {
        const live = getClusterNodes(state.nodes, c).filter((n) => n.alive);
        const commits = new Set(live.map((n) => n.commitIndex));
        return `${c}: ${live.length}/3 alive · commitIndex ${commits.size <= 1 ? 'CONSISTENT' : 'DIVERGED'}`;
      })
      .join('\n');
  }
  if (cmd.startsWith('reshard')) {
    return [
      'ReshardPlanner (offline window analysis):',
      '  hot cross-shard pair: (104 [c1] -> 6809 [c3])',
      '  proposed override:    "6809": "c1"',
      '  projected effect:     2PC trips 1 -> 0 (executes via intra-shard Multi-Paxos)',
    ].join('\n');
  }
  return 'Supported commands: db | log | status <seq> | view | verify | reshard plan';
}
