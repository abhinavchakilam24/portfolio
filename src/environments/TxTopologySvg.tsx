import { PbftState } from '../simulations/pbft';
import { ShardLedgerState } from '../simulations/shardLedger';

interface Point {
  x: number;
  y: number;
}

const SHARD_COORDS: Record<string, Point> = {
  n1: { x: 112, y: 54 },
  n2: { x: 66, y: 146 },
  n3: { x: 158, y: 146 },
  n4: { x: 320, y: 54 },
  n5: { x: 274, y: 146 },
  n6: { x: 366, y: 146 },
  n7: { x: 528, y: 54 },
  n8: { x: 482, y: 146 },
  n9: { x: 574, y: 146 },
  c1: { x: 112, y: 105 },
  c2: { x: 320, y: 105 },
  c3: { x: 528, y: 105 },
};

const PBFT_COORDS: Record<string, Point> = (() => {
  const coords: Record<string, Point> = {};
  const cx = 320;
  const cy = 108;
  const rx = 210;
  const ry = 74;
  for (let i = 0; i < 7; i++) {
    const angle = -Math.PI / 2 + (i * 2 * Math.PI) / 7;
    coords[`n${i + 1}`] = {
      x: Math.round(cx + rx * Math.cos(angle)),
      y: Math.round(cy + ry * Math.sin(angle)),
    };
  }
  return coords;
})();

function arcPath(a: Point, b: Point, bend = -24): string {
  const mx = (a.x + b.x) / 2;
  const my = (a.y + b.y) / 2 + bend;
  return `M ${a.x} ${a.y} Q ${mx} ${my} ${b.x} ${b.y}`;
}

export function TxTopologySvg({
  mode,
  shardState,
  pbftState,
}: {
  mode: 'shardledger' | 'pbft';
  shardState: ShardLedgerState;
  pbftState: PbftState;
}) {
  if (mode === 'shardledger') {
    return (
      <div className="topo-svg-wrap">
        <svg
          viewBox="0 0 640 200"
          width="100%"
          height="190"
          role="img"
          aria-label="ShardLedger 9-node topology and active RPC packet arcs"
        >
          <defs>
            <marker id="arrow-cyan" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5" markerHeight="5" orient="auto-start-reverse">
              <path d="M 0 1 L 10 5 L 0 9 z" fill="#22D3EE" />
            </marker>
            <marker id="arrow-coral" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5" markerHeight="5" orient="auto-start-reverse">
              <path d="M 0 1 L 10 5 L 0 9 z" fill="#FB7185" />
            </marker>
          </defs>

          {/* Cluster boxes */}
          {[
            { id: 'c1', x: 30, label: 'Shard c1 (1..3000)' },
            { id: 'c2', x: 238, label: 'Shard c2 (3001..6000)' },
            { id: 'c3', x: 446, label: 'Shard c3 (6001..9000)' },
          ].map((box) => (
            <g key={box.id}>
              <rect
                x={box.x}
                y={18}
                width={164}
                height={162}
                rx={8}
                fill="#0D1218"
                stroke="rgba(237,241,245,0.12)"
              />
              <text
                x={box.x + 82}
                y={172}
                textAnchor="middle"
                fill="#8E9BAE"
                fontSize="10"
                fontFamily="JetBrains Mono, monospace"
              >
                {box.label}
              </text>
            </g>
          ))}

          {/* Active RPC arcs */}
          {shardState.messages.map((pkt, idx) => {
            const fromPt = SHARD_COORDS[pkt.from];
            const toPt = SHARD_COORDS[pkt.to];
            if (!fromPt || !toPt) return null;
            const dropped = pkt.status === 'dropped';
            const bend = pkt.from.startsWith('n1') && pkt.to.startsWith('n7') ? -32 : idx % 2 === 0 ? -18 : 18;
            return (
              <path
                key={pkt.id}
                d={arcPath(fromPt, toPt, bend)}
                fill="none"
                stroke={dropped ? '#FB7185' : pkt.kind.startsWith('TWO_PC') ? '#34D399' : '#22D3EE'}
                strokeWidth={2}
                strokeDasharray={dropped ? '4 4' : '6 4'}
                className={dropped ? undefined : 'topo-arc-flow'}
                markerEnd={dropped ? 'url(#arrow-coral)' : 'url(#arrow-cyan)'}
              />
            );
          })}

          {/* 9 nodes */}
          {shardState.nodes.map((node) => {
            const pt = SHARD_COORDS[node.label]!;
            const fill = !node.alive
              ? '#2A1219'
              : node.role === 'LEADER'
                ? '#0F2A36'
                : '#141B24';
            const stroke = !node.alive
              ? '#FB7185'
              : node.role === 'LEADER'
                ? '#22D3EE'
                : '#627084';
            return (
              <g key={node.id}>
                <circle cx={pt.x} cy={pt.y} r={16} fill={fill} stroke={stroke} strokeWidth={1.75} />
                <text
                  x={pt.x}
                  y={pt.y + 4}
                  textAnchor="middle"
                  fill={!node.alive ? '#FB7185' : '#EDF1F5'}
                  fontSize="11"
                  fontFamily="JetBrains Mono, monospace"
                >
                  {node.label}
                </text>
              </g>
            );
          })}
        </svg>
      </div>
    );
  }

  return (
    <div className="topo-svg-wrap">
      <svg
        viewBox="0 0 640 215"
        width="100%"
        height="195"
        role="img"
        aria-label="PBFT 7-replica collector-star topology and active consensus arcs"
      >
        <defs>
          <marker id="pbft-arrow-cyan" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5" markerHeight="5" orient="auto-start-reverse">
            <path d="M 0 1 L 10 5 L 0 9 z" fill="#22D3EE" />
          </marker>
          <marker id="pbft-arrow-warn" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5" markerHeight="5" orient="auto-start-reverse">
            <path d="M 0 1 L 10 5 L 0 9 z" fill="#F59E0B" />
          </marker>
        </defs>

        <ellipse
          cx={320}
          cy={108}
          rx={210}
          ry={74}
          fill="none"
          stroke="rgba(237,241,245,0.08)"
          strokeDasharray="4 4"
        />

        {pbftState.messages.map((pkt, idx) => {
          const fromPt = PBFT_COORDS[pkt.from];
          const toPt = PBFT_COORDS[pkt.to];
          if (!fromPt || !toPt) return null;
          const warn = pkt.status === 'rejected' || pkt.status === 'dropped';
          return (
            <path
              key={pkt.id}
              d={arcPath(fromPt, toPt, idx % 2 === 0 ? -12 : 12)}
              fill="none"
              stroke={pkt.status === 'rejected' ? '#F59E0B' : pkt.status === 'dropped' ? '#FB7185' : '#22D3EE'}
              strokeWidth={1.75}
              strokeDasharray={warn ? '4 4' : '6 4'}
              className={warn ? undefined : 'topo-arc-flow'}
              markerEnd={warn ? 'url(#pbft-arrow-warn)' : 'url(#pbft-arrow-cyan)'}
            />
          );
        })}

        {pbftState.nodes.map((node) => {
          const pt = PBFT_COORDS[node.label]!;
          const isPrimary = node.id === pbftState.primaryId;
          const stroke = !node.alive
            ? '#FB7185'
            : node.byzantine
              ? '#F59E0B'
              : isPrimary
                ? '#22D3EE'
                : '#627084';
          const fill = !node.alive
            ? '#2A1219'
            : node.byzantine
              ? '#2B200B'
              : isPrimary
                ? '#0F2A36'
                : '#141B24';
          return (
            <g key={node.id}>
              <circle cx={pt.x} cy={pt.y} r={18} fill={fill} stroke={stroke} strokeWidth={2} />
              <text
                x={pt.x}
                y={pt.y + 4}
                textAnchor="middle"
                fill="#EDF1F5"
                fontSize="11"
                fontFamily="JetBrains Mono, monospace"
              >
                {node.label}
              </text>
              {isPrimary && node.alive && (
                <text
                  x={pt.x}
                  y={pt.y + 30}
                  textAnchor="middle"
                  fill="#22D3EE"
                  fontSize="9"
                  fontFamily="JetBrains Mono, monospace"
                >
                  PRIMARY v{pbftState.view}
                </text>
              )}
            </g>
          );
        })}
      </svg>
    </div>
  );
}
