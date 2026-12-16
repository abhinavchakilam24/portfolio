export function ClusterTopologyFallback({ label = 'Static topology fallback' }: { label?: string }) {
  return (
    <div
      style={{
        width: '100%',
        height: '100%',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        padding: 16,
      }}
    >
      <svg
        viewBox="0 0 320 220"
        width="100%"
        height="220"
        role="img"
        aria-label="Three replicated consensus shards over a kernel and storage bus"
      >
        <defs>
          <linearGradient id="busGrad" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="#22D3EE" stopOpacity="0.2" />
            <stop offset="50%" stopColor="#34D399" stopOpacity="0.45" />
            <stop offset="100%" stopColor="#22D3EE" stopOpacity="0.2" />
          </linearGradient>
        </defs>
        {/* Shard pods */}
        {[
          { x: 34, label: 'c1 · Paxos', color: '#22D3EE' },
          { x: 128, label: 'c2 · Paxos', color: '#22D3EE' },
          { x: 222, label: 'c3 · Paxos', color: '#34D399' },
        ].map((pod) => (
          <g key={pod.label}>
            <rect
              x={pod.x}
              y={26}
              width={64}
              height={74}
              rx={6}
              fill="#12171E"
              stroke={pod.color}
              strokeOpacity={0.65}
            />
            <circle cx={pod.x + 18} cy={50} r={5} fill={pod.color} />
            <circle cx={pod.x + 46} cy={50} r={5} fill="#8E9BAE" />
            <circle cx={pod.x + 32} cy={74} r={5} fill="#8E9BAE" />
            <text
              x={pod.x + 32}
              y={114}
              textAnchor="middle"
              fill="#8E9BAE"
              fontSize="10"
              fontFamily="JetBrains Mono, monospace"
            >
              {pod.label}
            </text>
            <line
              x1={pod.x + 32}
              y1={120}
              x2={pod.x + 32}
              y2={152}
              stroke={pod.color}
              strokeOpacity={0.45}
              strokeDasharray="3 3"
            />
          </g>
        ))}

        {/* Kernel / Storage Bus */}
        <rect
          x={26}
          y={152}
          width={268}
          height={38}
          rx={6}
          fill="url(#busGrad)"
          stroke="#22D3EE"
          strokeOpacity={0.4}
        />
        <text
          x={160}
          y={175}
          textAnchor="middle"
          fill="#EDF1F5"
          fontSize="11"
          fontFamily="JetBrains Mono, monospace"
        >
          sched_ext · WAL · SecArch Bus
        </text>
      </svg>
      <span className="mono" style={{ fontSize: '0.7rem', color: 'var(--ink-dim)' }}>
        {label}
      </span>
    </div>
  );
}
