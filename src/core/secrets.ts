export type SecretId = 'nosy' | 'panic' | 'insomniac' | 'offer' | 'matrix' | 'boarding';

export interface SecretDef {
  id: SecretId;
  label: string;
  hint: string;
}

export const SECRETS: SecretDef[] = [
  { id: 'nosy', label: 'nosy', hint: 'checked the boot sequence or secrets drawer.' },
  { id: 'panic', label: 'kernel_panic', hint: 'clicked do_not_open.exe on the desktop.' },
  { id: 'insomniac', label: 'sleep_starved', hint: 'tried checking off sleep on todo.txt.' },
  { id: 'offer', label: 'sudo_hire', hint: "ran 'sudo hire abhinav' in the terminal." },
  { id: 'matrix', label: 'red_pill', hint: "ran 'matrix' in the terminal." },
  { id: 'boarding', label: 'cleared_for_takeoff', hint: 'tore the boarding pass stub at the bottom.' },
];
