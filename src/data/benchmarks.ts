export interface PbftSmallBankRow {
  op: string;
  count: number;
  meanMs: number;
  p50Ms: number;
  p95Ms: number;
  p99Ms: number;
}

// Verbatim rows from byzantine-fault-tolerant-transaction-processing/pbft/persistent_storage/sb_metrics_1763279125981.csv
export const PBFT_SMALLBANK_METRICS: PbftSmallBankRow[] = [
  { op: 'SB_BALANCE', count: 40, meanMs: 93.458, p50Ms: 85.205, p95Ms: 194.841, p99Ms: 245.581 },
  { op: 'SB_DEPOSIT_CHECKING', count: 41, meanMs: 1553.203, p50Ms: 1435.26, p95Ms: 2487.778, p99Ms: 2704.47 },
  { op: 'SB_TRANSACT_SAVINGS', count: 47, meanMs: 1687.835, p50Ms: 1776.91, p95Ms: 2151.042, p99Ms: 2328.62 },
  { op: 'SB_WRITE_CHECK', count: 32, meanMs: 1644.615, p50Ms: 1588.81, p95Ms: 2431.624, p99Ms: 2822.285 },
  { op: 'SB_SEND_PAYMENT', count: 43, meanMs: 1522.251, p50Ms: 1492.976, p95Ms: 2246.637, p99Ms: 2673.187 },
  { op: 'SB_AMALGAMATE', count: 23, meanMs: 1601.532, p50Ms: 1604.043, p95Ms: 2027.987, p99Ms: 2392.25 },
];
