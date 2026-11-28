export type Suspect = {
  id: string;
  name: string;
  role: string;
  note: string;
};

export type EvidenceRow = [string, string];

export type ChatLine = {
  from: string;
  time: string;
  text: string;
  deleted?: boolean;
};

export type Evidence =
  | { kind: 'log'; title: string; source: string; columns: string[]; rows: string[][] }
  | { kind: 'meta'; title: string; source: string; rows: EvidenceRow[] }
  | { kind: 'chat'; title: string; source: string; lines: ChatLine[] }
  | { kind: 'note'; title: string; source: string; text: string };

export type CaseData = {
  title: string;
  location: string;
  briefing: string;
  suspects: Suspect[];
  evidence: Evidence[];
  culprit: string;
  solution: string;
};

export type PublicCase = {
  number: number;
  title: string;
  location: string;
  briefing: string;
  suspects: Suspect[];
  totalEvidence: number;
};

export type PlayerState = {
  opened: number;
  /** Evidence opened before the case closed (for the share card). */
  used?: number;
  wrong: string[];
  status: 'playing' | 'solved' | 'failed';
  score: number;
  startedAt: number;
  finishedAt?: number;
};

export type CaseStats = {
  played: number;
  solved: number;
  failed: number;
  avgScore: number;
  firstAccusations: Record<string, number>;
};

export type Profile = {
  streak: number;
  best: number;
  solved: number;
  rank: string;
};

export type LeaderEntry = {
  username: string;
  score: number;
  seconds: number;
  avatar?: string;
};

export type GameResponse = {
  case: PublicCase;
  evidence: Evidence[];
  state: PlayerState;
  profile: Profile;
  username: string | null;
  reveal?: { culprit: string; solution: string };
  stats?: CaseStats;
};

export type SplashResponse = {
  number: number;
  title: string;
  location: string;
  status: PlayerState['status'] | 'new';
  solvedCount: number;
  streak: number;
};

export type LeaderboardResponse = {
  entries: LeaderEntry[];
  you?: { rank: number; score: number; seconds: number };
};

export const MAX_ACCUSATIONS = 3;
export const OPEN_COST = 15;
export const WRONG_COST = 25;
