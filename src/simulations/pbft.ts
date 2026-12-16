// Pure deterministic state machine for 7-replica Collector-Star PBFT.
// Zero React, DOM, Canvas, or Three.js dependencies.

export type PbftFaultScenario =
  | 'healthy'
  | 'crash_two_backups'
  | 'crash_three_no_quorum'
  | 'primary_equivocation'
  | 'invalid_signature';

export type PbftReplicaStatus =
  | 'IDLE'
  | 'PRE_PREPARED'
  | 'PREPARED'
  | 'COMMITTED'
  | 'EXECUTED'
  | 'VIEW_CHANGE';

export type PbftOutcome =
  | 'IDLE'
  | 'IN_FLIGHT'
  | 'COMMITTED'
  | 'VIEW_CHANGED_AND_COMMITTED'
  | 'STALLED_NO_QUORUM';

export interface PbftNode {
  id: number;
  label: string;
  alive: boolean;
  byzantine: boolean;
  attackLabel?: string;
  assignedSeq: number | null;
  status: PbftReplicaStatus;
  executedSeq: number;
  lastCheckpointSeq: number;
}

export interface PbftMessagePacket {
  id: string;
  from: string;
  to: string;
  label: string;
  status: 'delivered' | 'rejected' | 'dropped';
}

export interface PbftState {
  scenario: PbftFaultScenario;
  n: number;
  f: number;
  quorum: number; // 2f + 1 = 5
  view: number;
  primaryId: number;
  seq: number;
  stepIndex: number;
  maxSteps: number;
  outcome: PbftOutcome;
  phaseTitle: string;
  plainExplanation: string;
  txLabel: string;
  balances: Record<string, number>;
  nodes: PbftNode[];
  messages: PbftMessagePacket[];
  newViewLog: Array<{ view: number; leaderId: number; vcCount: number; reason: string }>;
  checkpoints: Array<{ seq: number; proofs: number; stable: boolean }>;
  events: string[];
}

export function primaryForView(view: number, n = 7): number {
  return ((view - 1) % n) + 1;
}

export function createInitialPbftState(scenario: PbftFaultScenario = 'healthy'): PbftState {
  const nodes: PbftNode[] = Array.from({ length: 7 }, (_, i) => {
    const id = i + 1;
    let alive = true;
    let byzantine = false;
    let attackLabel: string | undefined;

    if (scenario === 'crash_two_backups' && (id === 6 || id === 7)) {
      alive = false;
      attackLabel = 'crash';
    } else if (scenario === 'crash_three_no_quorum' && (id === 5 || id === 6 || id === 7)) {
      alive = false;
      attackLabel = 'crash';
    } else if (scenario === 'primary_equivocation' && id === 1) {
      byzantine = true;
      attackLabel = 'equivocation(n6, n7)';
    } else if (scenario === 'invalid_signature' && id === 3) {
      byzantine = true;
      attackLabel = 'sign';
    }

    return {
      id,
      label: `n${id}`,
      alive,
      byzantine,
      attackLabel,
      assignedSeq: null,
      status: 'IDLE',
      executedSeq: 0,
      lastCheckpointSeq: 0,
    };
  });

  const scenarioNotes: Record<PbftFaultScenario, string> = {
    healthy: 'All 7 replicas online. Primary n1 leads view 1; 2f + 1 = 5 signatures form quorum.',
    crash_two_backups:
      'Backups n6 and n7 crashed (f = 2 faults). Honest quorum of 5 replicas remains reachable.',
    crash_three_no_quorum:
      'Three replicas (n5, n6, n7) crashed, leaving 4/7 nodes—below 2f + 1 = 5 safety threshold.',
    primary_equivocation:
      'Byzantine primary n1 sends conflicting sequence numbers (seq=1 vs seq=2 to n6, n7) per Node.java attackEquivocation.',
    invalid_signature:
      'Replica n3 injects an invalid signature on Prepare; honest nodes reject it via SignatureUtil.verify.',
  };

  return {
    scenario,
    n: 7,
    f: 2,
    quorum: 5,
    view: 1,
    primaryId: 1,
    seq: 1,
    stepIndex: 0,
    maxSteps: 5,
    outcome: 'IDLE',
    phaseTitle: 'Ready to submit PBFT transfer',
    plainExplanation: scenarioNotes[scenario],
    txLabel: 'Transfer $25: A -> B',
    balances: { A: 100, B: 100, C: 100 },
    nodes,
    messages: [],
    newViewLog: [],
    checkpoints: [{ seq: 0, proofs: 7, stable: true }],
    events: [`PBFT cluster initialized (n=7, f=2, quorum=5, scenario=${scenario}).`],
  };
}

export function stepPbft(state: PbftState): PbftState {
  if (
    state.outcome === 'COMMITTED' ||
    state.outcome === 'VIEW_CHANGED_AND_COMMITTED' ||
    state.outcome === 'STALLED_NO_QUORUM'
  ) {
    return state;
  }

  const next = structuredClone(state);
  const aliveNodes = next.nodes.filter((n) => n.alive);
  const primary = next.nodes.find((n) => n.id === next.primaryId)!;

  if (next.stepIndex === 0) {
    next.stepIndex = 1;
    next.outcome = 'IN_FLIGHT';

    if (next.scenario === 'primary_equivocation') {
      next.phaseTitle = 'Step 1/5 · Primary n1 Equivocates on PrePrepare';
      next.plainExplanation =
        'n1 assigns seq=1 to n2..n5 and conflicting seq=2 to n6, n7 (matching Node.java attackEquivocation).';
      next.nodes.forEach((n) => {
        if (n.alive) {
          n.status = 'PRE_PREPARED';
          n.assignedSeq = n.id === 6 || n.id === 7 ? 2 : 1;
        }
      });
      next.messages = next.nodes
        .filter((n) => n.id !== 1)
        .map((n) => ({
          id: `pp-${n.id}`,
          from: 'n1',
          to: n.label,
          label: n.id >= 6 ? 'PrePrepare(v=1, s=2) [CONFLICT]' : 'PrePrepare(v=1, s=1)',
          status: n.id >= 6 ? 'rejected' : 'delivered',
        }));
      next.events.push('[EQUIVOCATION] Primary n1 sent conflicting seq=1 vs seq=2 PrePrepare.');
      return next;
    }

    next.phaseTitle = `Step 1/5 · Primary n${primary.id} Multicasts PrePrepare`;
    next.plainExplanation = `Primary n${primary.id} signs PrePrepare(view=${next.view}, seq=${next.seq}) and multicasts to backups.`;
    next.nodes.forEach((n) => {
      if (n.alive) {
        n.status = 'PRE_PREPARED';
        n.assignedSeq = next.seq;
      }
    });
    next.messages = next.nodes
      .filter((n) => n.id !== primary.id)
      .map((n) => ({
        id: `pp-${n.id}`,
        from: primary.label,
        to: n.label,
        label: `PrePrepare(v=${next.view}, s=${next.seq})`,
        status: n.alive ? 'delivered' : 'dropped',
      }));
    next.events.push(`[PRE-PREPARE] n${primary.id} multicast PrePrepare(v=${next.view}, s=${next.seq}).`);
    return next;
  }

  if (next.stepIndex === 1) {
    next.stepIndex = 2;

    if (next.scenario === 'primary_equivocation') {
      // Equivocation triggers ViewChange -> View 2 (Primary n2)
      next.view = 2;
      next.primaryId = primaryForView(2, next.n);
      next.phaseTitle = 'Step 2/5 · Equivocation Detected → View Change (v=2, n2)';
      next.plainExplanation =
        'Replicas detect conflicting sequence numbers / timeout and broadcast ViewChange. New primary n2 collects 2f+1 = 5 ViewChange proofs and issues NewView(v=2).';
      next.nodes.forEach((n) => {
        if (n.alive && !n.byzantine) {
          n.status = 'VIEW_CHANGE';
          n.assignedSeq = 1;
        }
      });
      next.newViewLog.push({
        view: 2,
        leaderId: 2,
        vcCount: 6,
        reason: 'Primary n1 equivocation detected',
      });
      next.messages = [3, 4, 5, 6, 7].map((id) => ({
        id: `vc-${id}`,
        from: `n${id}`,
        to: 'n2',
        label: 'ViewChange(newView=2)',
        status: 'delivered',
      }));
      next.events.push('[VIEW-CHANGE] n2 collected 6 >= 5 ViewChange msgs and broadcast NewView(v=2).');
      return next;
    }

    const validSenders = aliveNodes.filter((n) => !(next.scenario === 'invalid_signature' && n.id === 3));
    if (validSenders.length < next.quorum) {
      next.outcome = 'STALLED_NO_QUORUM';
      next.phaseTitle = 'Stalled — Below 2f + 1 (5) Prepare Quorum';
      next.plainExplanation = `Only ${validSenders.length}/7 valid Prepare votes collected. PBFT halts rather than risking a split-brain commit.`;
      next.messages = aliveNodes
        .filter((n) => n.id !== primary.id)
        .map((n) => ({
          id: `prep-${n.id}`,
          from: n.label,
          to: primary.label,
          label: 'SendPrepare',
          status: 'delivered',
        }));
      next.events.push(`[STALL] Collected ${validSenders.length}/5 Prepare msgs; cannot form quorum.`);
      return next;
    }

    next.phaseTitle = `Step 2/5 · Collector n${primary.id} Gathers ${validSenders.length}/5 Prepare Votes`;
    next.plainExplanation =
      next.scenario === 'invalid_signature'
        ? `Replica n3 sent an invalid Prepare signature and was rejected, but ${validSenders.length} honest signatures still satisfy 2f + 1 = 5.`
        : `Backups verify digest and send signed PrepareMessage to collector n${primary.id}. Threshold 2f + 1 = 5 met.`;
    next.nodes.forEach((n) => {
      if (n.alive && !(next.scenario === 'invalid_signature' && n.id === 3)) {
        n.status = 'PREPARED';
      }
    });
    next.messages = next.nodes
      .filter((n) => n.id !== primary.id)
      .map((n) => ({
        id: `prep-${n.id}`,
        from: n.label,
        to: primary.label,
        label:
          next.scenario === 'invalid_signature' && n.id === 3
            ? 'SendPrepare [BAD SIG]'
            : `SendPrepare(v=${next.view}, s=${next.seq})`,
        status: !n.alive
          ? 'dropped'
          : next.scenario === 'invalid_signature' && n.id === 3
            ? 'rejected'
            : 'delivered',
      }));
    next.events.push(`[PREPARE] Collector n${primary.id} reached ${validSenders.length}/5 valid Prepare proofs.`);
    return next;
  }

  if (next.stepIndex === 2) {
    next.stepIndex = 3;
    next.phaseTitle = `Step 3/5 · n${primary.id} Broadcasts CollectedPreparations`;
    next.plainExplanation = `Primary n${primary.id} broadcasts the bundled Prepare certificate (2f+1 proofs) to all replicas, transitioning them to PREPARED.`;
    next.nodes.forEach((n) => {
      if (n.alive && !n.byzantine) {
        n.status = 'PREPARED';
        n.assignedSeq = next.seq;
      }
    });
    next.messages = next.nodes
      .filter((n) => n.id !== primary.id)
      .map((n) => ({
        id: `bprep-${n.id}`,
        from: primary.label,
        to: n.label,
        label: `BroadcastPrepare(v=${next.view}, proofs>=5)`,
        status: n.alive ? 'delivered' : 'dropped',
      }));
    next.events.push(`[BROADCAST-PREPARE] n${primary.id} distributed CollectedPreparations(v=${next.view}).`);
    return next;
  }

  if (next.stepIndex === 3) {
    next.stepIndex = 4;
    const committers = next.nodes.filter((n) => n.alive && !n.byzantine);
    next.phaseTitle = `Step 4/5 · Collector n${primary.id} Gathers ${committers.length}/5 Commit Votes`;
    next.plainExplanation = `Prepared replicas send signed CommitMessage to n${primary.id}. ${committers.length} >= 5 commits guarantee total order across view changes.`;
    next.nodes.forEach((n) => {
      if (n.alive && !n.byzantine) {
        n.status = 'COMMITTED';
      }
    });
    next.messages = next.nodes
      .filter((n) => n.id !== primary.id)
      .map((n) => ({
        id: `com-${n.id}`,
        from: n.label,
        to: primary.label,
        label: `SendCommit(v=${next.view}, s=${next.seq})`,
        status: !n.alive ? 'dropped' : n.byzantine ? 'rejected' : 'delivered',
      }));
    next.events.push(`[COMMIT] n${primary.id} gathered ${committers.length}/5 Commit proofs.`);
    return next;
  }

  next.stepIndex = 5;
  const committedViaViewChange = next.scenario === 'primary_equivocation';
  next.outcome = committedViaViewChange ? 'VIEW_CHANGED_AND_COMMITTED' : 'COMMITTED';
  next.balances.A = 75;
  next.balances.B = 125;
  next.nodes.forEach((n) => {
    if (n.alive && !n.byzantine) {
      n.status = 'EXECUTED';
      n.executedSeq = 1;
      n.lastCheckpointSeq = 1;
    }
  });
  const stableProofs = next.nodes.filter((n) => n.alive && !n.byzantine).length;
  next.checkpoints.push({
    seq: 1,
    proofs: stableProofs,
    stable: stableProofs >= next.quorum,
  });
  next.messages = [];
  next.phaseTitle = committedViaViewChange
    ? 'Committed After View Change (View 2)'
    : 'Committed & Checkpointed (PBFT)';
  next.plainExplanation = committedViaViewChange
    ? `New primary n2 drove seq=1 to execution across ${stableProofs} honest replicas. Balances: A=$75, B=$125.`
    : `All ${stableProofs} honest replicas executed seq=1 and exchanged CheckpointMessage proofs (stable >= 5). Balances: A=$75, B=$125.`;
  next.events.push(`[EXECUTED] seq=1 applied (A=$75, B=$125) with ${stableProofs}/5 checkpoint proofs.`);
  return next;
}

export function runPbftInspectorCommand(state: PbftState, rawCmd: string): string {
  const cmd = rawCmd.trim().toLowerCase();
  if (cmd === 'db') {
    return Object.entries(state.balances)
      .map(([acct, bal]) => `acct ${acct}: $${bal}`)
      .join('\n');
  }
  if (cmd === 'log') {
    return state.nodes
      .map(
        (n) =>
          `${n.label} [${n.alive ? (n.byzantine ? 'BYZ' : 'OK') : 'DOWN'}]: view=${state.view} seq=${n.assignedSeq ?? '-'} status=${n.status}`,
      )
      .join('\n');
  }
  if (cmd.startsWith('status')) {
    return state.nodes.map((n) => `${n.label}: ${n.status}`).join('\n');
  }
  if (cmd === 'view') {
    if (state.newViewLog.length === 0) {
      return `currentView=${state.view} primary=n${state.primaryId} (no view changes triggered)`;
    }
    return state.newViewLog
      .map(
        (v) =>
          `NEW-VIEW(v=${v.view}, primary=n${v.leaderId}, vcProofs=${v.vcCount}/5) — ${v.reason}`,
      )
      .join('\n');
  }
  if (cmd === 'checkpoint') {
    return state.checkpoints
      .map((cp) => `seq=${cp.seq} proofs=${cp.proofs}/5 stable=${cp.stable}`)
      .join('\n');
  }
  return 'Supported commands: db | log | status <seq> | view | checkpoint';
}
