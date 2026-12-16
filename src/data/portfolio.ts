export interface ExperienceItem {
  id: string;
  company: string;
  role: string;
  team: string;
  period: string;
  location: string;
  summary: string;
  architectureFlow: string[];
  highlights: string[];
  tags: string[];
}

export interface EducationItem {
  institution: string;
  degree: string;
  period: string;
  location: string;
  coursework: string[];
}

export interface ProjectMeta {
  id: string;
  title: string;
  subtitle: string;
  repoUrl?: string;
  statusNote: string;
  stack: string[];
  summary: string;
}

export interface ProofRepo {
  id: string;
  name: string;
  language: string;
  summary: string;
  repoUrl: string;
  keyFiles: Array<{ label: string; url: string }>;
}

export const PROOF_REPOS: ProofRepo[] = [
  {
    id: 'shardledger',
    name: '2pc-paxos-distributed-transaction-processing',
    language: 'Java 21 · gRPC',
    summary: '9-node Multi-Paxos + 2PC sharded store with MapDB WAL & offline resharding',
    repoUrl: 'https://github.com/abhinavchakilam24/2pc-paxos-distributed-transaction-processing',
    keyFiles: [
      {
        label: 'TwoPcManager.java',
        url: 'https://github.com/abhinavchakilam24/2pc-paxos-distributed-transaction-processing/blob/main/paxos/node/src/main/java/org/paxos/node/TwoPcManager.java',
      },
      {
        label: 'NodeState.java',
        url: 'https://github.com/abhinavchakilam24/2pc-paxos-distributed-transaction-processing/blob/main/paxos/node/src/main/java/org/paxos/node/NodeState.java',
      },
      {
        label: 'ReshardPlanner.java',
        url: 'https://github.com/abhinavchakilam24/2pc-paxos-distributed-transaction-processing/blob/main/paxos/client/src/main/java/org/paxos/client/ReshardPlanner.java',
      },
    ],
  },
  {
    id: 'pbft',
    name: 'byzantine-fault-tolerant-transaction-processing',
    language: 'Java 21 · gRPC',
    summary: '7-replica collector-star PBFT with view changes, checkpoints & SmallBank',
    repoUrl: 'https://github.com/abhinavchakilam24/byzantine-fault-tolerant-transaction-processing',
    keyFiles: [
      {
        label: 'Node.java',
        url: 'https://github.com/abhinavchakilam24/byzantine-fault-tolerant-transaction-processing/blob/main/pbft/src/main/java/org/example/server/Node.java',
      },
      {
        label: 'pbft.proto',
        url: 'https://github.com/abhinavchakilam24/byzantine-fault-tolerant-transaction-processing/blob/main/pbft/src/main/proto/pbft.proto',
      },
    ],
  },
  {
    id: 'bwb',
    name: 'bounded-wakeup-scheduler',
    language: 'C · eBPF · sched_ext',
    summary: 'Linux sched_ext scheduler balancing wakeup latency and CPU fairness',
    repoUrl: 'https://github.com/abhinavchakilam24/bounded-wakeup-scheduler',
    keyFiles: [
      {
        label: 'bwb_policy.h',
        url: 'https://github.com/abhinavchakilam24/bounded-wakeup-scheduler/blob/main/include/bwb_policy.h',
      },
      {
        label: 'bwb.bpf.c',
        url: 'https://github.com/abhinavchakilam24/bounded-wakeup-scheduler/blob/main/src/bwb.bpf.c',
      },
    ],
  },
  {
    id: 'learnflow',
    name: 'learn-flow',
    language: 'Inference Exploration',
    summary: 'Self-hosted model inference & systems experimentation',
    repoUrl: 'https://github.com/abhinavchakilam24/learn-flow',
    keyFiles: [],
  },
];

export const PROFILE = {
  name: 'Abhinav Chakilam',
  handle: 'chakilam.sys',
  location: 'Stony Brook, NY',
  email: 'abhinavchakilam24@gmail.com',
  githubUrl: 'https://github.com/abhinavchakilam24',
  linkedinUrl: 'https://www.linkedin.com/in/abhinavchakilam',
  resumeUrl: '/Abhinav_Chakilam_Resume.pdf',
  headline: 'Building reliable systems, from the kernel to the cluster.',
  pitch:
    'I build software and care deeply about the systems it runs on—distributed consensus, Linux scheduling, storage integrity, and low-latency backend infrastructure.',
  subpitch:
    'MS in Computer Science at Stony Brook University (expected Jan 2027), following an SDE internship in Amazon Payments and 2.5 years of production engineering at Broadridge.',
  certification: 'AWS Certified Solutions Architect – Associate',
} as const;

export const EDUCATION: EducationItem[] = [
  {
    institution: 'Stony Brook University',
    degree: 'Master of Science in Computer Science',
    period: 'Aug 2025 – Jan 2027',
    location: 'Stony Brook, NY',
    coursework: [
      'Distributed Systems',
      'Operating Systems',
      'Database Systems',
      'Data Science Fundamentals',
    ],
  },
  {
    institution: 'Gokaraju Rangaraju Institute of Engineering and Technology',
    degree: 'Bachelor of Technology in Computer Science and Engineering',
    period: 'Aug 2019 – May 2023',
    location: 'Hyderabad, India',
    coursework: [
      'Data Structures',
      'Algorithms',
      'Machine Learning',
      'Cloud Computing',
      'Artificial Intelligence',
    ],
  },
];

export const EXPERIENCE: ExperienceItem[] = [
  {
    id: 'amazon',
    company: 'Amazon',
    role: 'Software Development Engineer Intern',
    team: 'Payments',
    period: 'Jun 2026 – Aug 2026',
    location: 'Bellevue, WA',
    summary:
      'Focused on moving ML-driven payment risk evaluation toward low-latency production serving, tightening serving-path access patterns, and standardizing agentic engineering workflows.',
    architectureFlow: [
      'Payment Event',
      'DynamoDB Feature Read',
      'SageMaker Inference',
      'Preventive Rule Guard',
    ],
    highlights: [
      'Replaced periodic 180-day static account revalidation with an ML-driven risk-scoring pipeline integrating SageMaker and DynamoDB for low-latency serving and automated weekly retraining.',
      'Investigated interconnected payment datasets via Redshift SQL to isolate recurring failure patterns and introduce preventive validation checks.',
      'Built Argo, an LLM-agnostic agent toolkit encoding codebase context, conventions, and execution guardrails through reusable skills.',
    ],
    tags: ['SageMaker', 'DynamoDB', 'Redshift SQL', 'Inference Serving', 'Argo'],
  },
  {
    id: 'broadridge',
    company: 'Broadridge',
    role: 'Associate Software Engineer',
    team: 'Invoicing and Revenue',
    period: 'Jan 2023 – Jul 2025',
    location: 'Bangalore, India',
    summary:
      'Engineered high-throughput financial billing, reconciliation, and AWS data pipelines serving institutional clients under strict correctness requirements.',
    architectureFlow: [
      '1M Daily Events',
      'Kafka Stream',
      'Multi-Tenant Rules',
      'Reconciled Invoice / S3',
    ],
    highlights: [
      'Engineered an event-driven billing pipeline using Java and Apache Kafka processing 1M daily events across 12 institutional clients, cutting data refresh latency from 5 hours to under 7 minutes.',
      'Architected a configuration-driven, multi-tenant billing platform decoupling client policies from core processing, reducing manual accounting effort by 25%.',
      'Re-architected a postage calculation microservice handling 200K daily calculations with USPS rate caching and batched computation.',
      'Automated migration of 40 TB of historical billing data to AWS (Python, S3, CloudWatch, CloudTrail), reducing infrastructure costs by 40%.',
      'Built a Java and SQL reconciliation pipeline processing 500K daily trade records (30% accuracy gain, 50% less manual intervention) plus a 150+ scenario Playwright regression suite.',
    ],
    tags: ['Java', 'Apache Kafka', 'AWS S3', 'Python', 'SQL', 'Playwright'],
  },
];

export const PROJECTS: ProjectMeta[] = [
  {
    id: 'shardledger',
    title: 'ShardLedger — Multi-Paxos + 2PC Distributed Store',
    subtitle: '9 nodes · 3 shards · gRPC · MapDB WAL · offline resharding',
    repoUrl: 'https://github.com/abhinavchakilam24/2pc-paxos-distributed-transaction-processing',
    statusNote: 'Verified against local Java 21 / Gradle repository clone',
    stack: ['Java 21', 'gRPC', 'Multi-Paxos', '2PC', 'MapDB WAL'],
    summary:
      'Sharded transaction processor pairing per-cluster Multi-Paxos consensus with Two-Phase Commit, WAL-backed abort rollback, runtime CLI inspection (db, log, status, view, verify), and workload-driven offline resharding.',
  },
  {
    id: 'pbft',
    title: 'Byzantine Fault-Tolerant Transaction Processing (PBFT)',
    subtitle: '7 replicas · f = 2 · collector-star PBFT · view changes & checkpoints',
    repoUrl: 'https://github.com/abhinavchakilam24/byzantine-fault-tolerant-transaction-processing',
    statusNote: 'Verified against local Java 21 / Gradle repository clone',
    stack: ['Java 21', 'gRPC', 'PBFT', 'RSA Signatures', 'SmallBank'],
    summary:
      'Seven-node PBFT engine supporting signed client/replica messages, collector-coordinated prepare/commit quorums (2f+1 = 5), view changes, checkpoint certificates, and explicit Byzantine attack modes (crash, sign, time, dark, equivocation).',
  },
  {
    id: 'bwb',
    title: 'Bounded Wakeup Boosting — Linux CPU Scheduler',
    subtitle: 'C + eBPF · sched_ext · virtual-runtime · shared boost budget',
    repoUrl: 'https://github.com/abhinavchakilam24/bounded-wakeup-scheduler',
    statusNote: 'Verified against local C/eBPF repository clone (CSE 506, Fall 2026)',
    stack: ['C', 'eBPF', 'sched_ext', 'Linux', 'bpf_timer'],
    summary:
      'Experimental Linux CPU scheduler exploring bounded wakeup preference using dual dispatch queues (ORDINARY_DSQ / WAKE_DSQ), a 20 ms per 100 ms shared boost budget with debt carryover, and high-resolution bpf_timer preemption.',
  },
  {
    id: 'secarch',
    title: 'SecArch Integrity (Sunduq) — Archival Storage Research',
    subtitle: 'Stony Brook File Systems & Storage Lab · Advisor: Prof. Erez Zadok',
    statusNote: 'Private lab repository — conceptual architectural overview only',
    stack: ['Rust', 'Erasure Coding', 'Integrity Metadata', 'Archival Storage'],
    summary:
      'Collaborative File Systems and Storage Lab research exploring long-lived archival storage across untrusted nodes, reducing integrity metadata rewrites during hash-algorithm replacement while preserving 3-node availability.',
  },
];
