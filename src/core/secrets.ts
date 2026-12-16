export type SecretId = 'nosy' | 'panic' | 'insomniac' | 'offer' | 'matrix' | 'handshake';

export interface SecretDef {
  id: SecretId;
  label: string;
  hint: string;
}

export const SECRETS: SecretDef[] = [
  { id: 'nosy', label: 'audit_proc', hint: 'inspected boot sequence or secrets registry.' },
  { id: 'panic', label: 'kernel_panic', hint: 'executed panic.sh on the desktop.' },
  { id: 'insomniac', label: 'sleep_starved', hint: 'tried clearing [ ] sleep on cluster.conf.' },
  { id: 'offer', label: 'sudo_hire', hint: "ran 'sudo hire abhinav' in tty0." },
  { id: 'matrix', label: 'ring_buffer', hint: "ran 'matrix' in tty0." },
  { id: 'handshake', label: 'ssh_verified', hint: 'completed the SSH handshake in ssh_connect.sh.' },
];
