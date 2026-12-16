export interface SourceSnippet {
  id: string;
  file: string;
  repoName: string;
  repoUrl: string;
  language: string;
  caption: string;
  code: string;
}

export const SOURCE_EXCERPTS: Record<string, SourceSnippet> = {
  'shardledger-2pc': {
    id: 'shardledger-2pc',
    file: 'paxos/node/src/main/java/org/paxos/node/NodeServiceImpl.java',
    repoName: '2pc-paxos-distributed-transaction-processing',
    repoUrl: 'https://github.com/abhinavchakilam24/2pc-paxos-distributed-transaction-processing',
    language: 'Java',
    caption: 'Participant TwoPcPrepare handler acquiring lock and replicating TWO_PC_PREPARE via Paxos.',
    code: `String recvKey = tx.getReceiver();
boolean acquired = tryAcquireSingleLockWithTimer(recvKey);
if (!acquired) {
    resp.onNext(TwoPcPreparedReply.newBuilder()
        .setTxnId(txnId).setPrepared(false).setError("LOCKED").build());
    resp.onCompleted();
    return;
}
st.twoPc.beginParticipant(txnId, tx, req.getDigest());
OptionalLong seq = replicateAsLeaderWithStage(paxosReq, TwoPcStage.TWO_PC_PREPARE);
if (seq.isEmpty()) {
    st.releaseSingleLock(recvKey);
    // Return REPLICATION_FAILED so coordinator decides ABORT
}`,
  },
  'shardledger-wal': {
    id: 'shardledger-wal',
    file: 'paxos/node/src/main/java/org/paxos/node/NodeState.java',
    repoName: '2pc-paxos-distributed-transaction-processing',
    repoUrl: 'https://github.com/abhinavchakilam24/2pc-paxos-distributed-transaction-processing',
    language: 'Java',
    caption: 'WAL-backed debit during 2PC Prepare and deterministic undo on Abort.',
    code: `public WalRecord walApplyPrepareDebit(String txnId, int senderId, long amount) {
    long oldBal = accountStore.getBalance(senderId);
    long newBal = oldBal - amount;
    if (newBal < 0) throw new IllegalStateException("INSUFFICIENT_FUNDS");
    accountStore.setBalance(senderId, newBal);
    WalRecord rec = new WalRecord(txnId, senderId, 0, amount, oldBal, 0L);
    walStore.put(txnId, rec);
    return rec;
}

public void walOnAbort(String txnId) {
    WalRecord rec = walStore.remove(txnId);
    if (rec == null) return;
    if (rec.senderId > 0) accountStore.setBalance(rec.senderId, rec.oldSenderBal);
    if (rec.receiverId > 0) accountStore.setBalance(rec.receiverId, rec.oldReceiverBal);
}`,
  },
  'pbft-equivocation': {
    id: 'pbft-equivocation',
    file: 'pbft/src/main/java/org/example/server/Node.java',
    repoName: 'byzantine-fault-tolerant-transaction-processing',
    repoUrl: 'https://github.com/abhinavchakilam24/byzantine-fault-tolerant-transaction-processing',
    language: 'Java',
    caption: 'Primary equivocation test mode sending conflicting sequence numbers (seq vs seq+1).',
    code: `if (attackEnabled && attackEquivocation && attackEquivTargets.contains(peerId)) {
    long altSeq = seq + 1;
    out = PrePrepareMessage.newBuilder()
        .setReplicaId(this.nodeId)
        .setView(currentView)
        .setSequenceNumber(altSeq) // Conflicting sequence for target subset
        .setRequestDigest(digestBS)
        .setRequest(request)
        .setSignature(ByteString.copyFrom(
            signBytes(sigPrePrepare(currentView, altSeq, this.nodeId, digestBS))))
        .build();
}`,
  },
  'pbft-viewchange': {
    id: 'pbft-viewchange',
    file: 'pbft/src/main/java/org/example/server/Node.java',
    repoName: 'byzantine-fault-tolerant-transaction-processing',
    repoUrl: 'https://github.com/abhinavchakilam24/byzantine-fault-tolerant-transaction-processing',
    language: 'Java',
    caption: 'View-change quorum (2f + 1 = 5 for n = 7, f = 2) triggering NEW-VIEW creation.',
    code: `int newLeaderId = (int) ((newView - 1) % n) + 1;
if (newLeaderId == this.nodeId) {
    Set<ViewChangeMessage> vcMessages = viewChangeMessages.get(newView);
    if (vcMessages != null && vcMessages.size() >= (2 * f + 1)) {
        createAndSendNewView(newView, new ArrayList<>(vcMessages));
    }
}`,
  },
  'bwb-policy': {
    id: 'bwb-policy',
    file: 'include/bwb_policy.h',
    repoName: 'bounded-wakeup-scheduler',
    repoUrl: 'https://github.com/abhinavchakilam24/bounded-wakeup-scheduler',
    language: 'C',
    caption: 'Portable BWB dispatch decision enforcing bounded-override credit & period remaining.',
    code: `/* A fair winner gets an ordinary slice and spends no override credit. */
if (mode == BWB_BOUNDED_OVERRIDE && boost == decision.fair)
    return decision;

if (bwb_is_bounded(mode)) {
    if (credit_ns <= 0)
        return decision;
    grant_ns = bwb_min(grant_ns, (u64)credit_ns);
    grant_ns = bwb_min(grant_ns, period_left_ns);
    if (!grant_ns || grant_ns < grant_floor_ns)
        return decision;
}
decision.selected = boost;
decision.slice_ns = grant_ns;
decision.boosted = true;`,
  },
};
