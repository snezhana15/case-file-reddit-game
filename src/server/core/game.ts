import { redis } from '@devvit/web/server';
import { getCase } from '../cases';
import {
  MAX_ACCUSATIONS,
  OPEN_COST,
  WRONG_COST,
  type CaseStats,
  type LeaderEntry,
  type PlayerState,
  type Profile,
  type PublicCase,
} from '../../shared/types';

const RANKS: [number, string][] = [
  [30, 'Chief of Forensics'],
  [14, 'Lead Investigator'],
  [7, 'Senior Examiner'],
  [3, 'Field Analyst'],
  [1, 'Rookie Detective'],
];

export const rankFor = (streak: number): string => {
  for (const [min, name] of RANKS) if (streak >= min) return name;
  return 'Civilian';
};

export const scoreFor = (opened: number, wrong: number): number =>
  Math.max(10, 100 - (opened - 1) * OPEN_COST - wrong * WRONG_COST);

const stateKey = (n: number, user: string) => `case:${n}:player:${user}`;
const statsKey = (n: number) => `case:${n}:stats`;
const boardKey = (n: number) => `case:${n}:board`;
const profileKey = (user: string) => `profile:${user}`;
const avatarKey = 'avatars';

export const toPublic = (n: number): PublicCase => {
  const c = getCase(n);
  return {
    number: n,
    title: c.title,
    location: c.location,
    briefing: c.briefing,
    suspects: c.suspects,
    totalEvidence: c.evidence.length,
  };
};

export const getState = async (n: number, user: string): Promise<PlayerState | null> => {
  const raw = await redis.get(stateKey(n, user));
  if (!raw) return null;
  const parsed: PlayerState = JSON.parse(raw);
  return parsed;
};

export const saveState = async (n: number, user: string, s: PlayerState) => {
  await redis.set(stateKey(n, user), JSON.stringify(s));
};

export const startState = async (n: number, user: string): Promise<PlayerState> => {
  const existing = await getState(n, user);
  if (existing) return existing;
  const s: PlayerState = { opened: 1, wrong: [], status: 'playing', score: 100, startedAt: Date.now() };
  await saveState(n, user, s);
  await redis.hIncrBy(statsKey(n), 'played', 1);
  return s;
};

export const getProfile = async (user: string): Promise<Profile> => {
  const h = await redis.hGetAll(profileKey(user));
  const streak = Number(h.streak ?? 0);
  return {
    streak,
    best: Number(h.best ?? 0),
    solved: Number(h.solved ?? 0),
    rank: rankFor(streak),
  };
};

// Streak counts consecutive case numbers. Replaying an older case never changes it.
const updateProfile = async (user: string, n: number, solved: boolean): Promise<Profile> => {
  const key = profileKey(user);
  const h = await redis.hGetAll(key);
  const last = Number(h.lastCase ?? 0);
  let streak = Number(h.streak ?? 0);
  let best = Number(h.best ?? 0);
  let solvedCount = Number(h.solved ?? 0);
  if (n > last) {
    if (solved) {
      streak = n === last + 1 ? streak + 1 : 1;
      solvedCount += 1;
    } else {
      streak = 0;
    }
    best = Math.max(best, streak);
    await redis.hSet(key, {
      lastCase: String(n),
      streak: String(streak),
      best: String(best),
      solved: String(solvedCount),
    });
  } else if (solved) {
    solvedCount += 1;
    await redis.hSet(key, { solved: String(solvedCount) });
  }
  return { streak, best, solved: solvedCount, rank: rankFor(streak) };
};

export type AccuseResult = { state: PlayerState; profile: Profile; correct: boolean; finished: boolean };

export const accuse = async (n: number, user: string, suspectId: string): Promise<AccuseResult> => {
  const c = getCase(n);
  const s = await startState(n, user);
  if (s.status !== 'playing') return { state: s, profile: await getProfile(user), correct: s.status === 'solved', finished: true };
  if (!c.suspects.some((x) => x.id === suspectId)) throw new Error('Unknown suspect');
  if (s.wrong.includes(suspectId)) throw new Error('Already cleared');

  if (s.wrong.length === 0) await redis.hIncrBy(statsKey(n), `first:${suspectId}`, 1);

  const correct = suspectId === c.culprit;
  if (!correct) s.wrong.push(suspectId);
  const finished = correct || s.wrong.length >= MAX_ACCUSATIONS;

  if (finished) {
    s.finishedAt = Date.now();
    s.score = scoreFor(s.opened, s.wrong.length);
    s.used = s.opened;
    s.opened = c.evidence.length; // reveal everything once the case is closed
    if (correct) {
      s.status = 'solved';
      await redis.hIncrBy(statsKey(n), 'solved', 1);
      await redis.hIncrBy(statsKey(n), 'scoreTotal', s.score);
      const seconds = Math.min(99999, Math.round((s.finishedAt - s.startedAt) / 1000));
      await redis.zAdd(boardKey(n), { member: user, score: (100 - s.score) * 100000 + seconds });
    } else {
      s.status = 'failed';
      s.score = 0;
      await redis.hIncrBy(statsKey(n), 'failed', 1);
    }
  } else {
    s.score = scoreFor(s.opened, s.wrong.length);
  }
  await saveState(n, user, s);
  const profile = finished ? await updateProfile(user, n, correct) : await getProfile(user);
  return { state: s, profile, correct, finished };
};

export const openNext = async (n: number, user: string): Promise<PlayerState> => {
  const c = getCase(n);
  const s = await startState(n, user);
  if (s.status === 'playing' && s.opened < c.evidence.length) {
    s.opened += 1;
    s.score = scoreFor(s.opened, s.wrong.length);
    await saveState(n, user, s);
  }
  return s;
};

export const getStats = async (n: number): Promise<CaseStats> => {
  const h = await redis.hGetAll(statsKey(n));
  const solved = Number(h.solved ?? 0);
  const first: Record<string, number> = {};
  for (const [k, v] of Object.entries(h)) if (k.startsWith('first:')) first[k.slice(6)] = Number(v);
  return {
    played: Number(h.played ?? 0),
    solved,
    failed: Number(h.failed ?? 0),
    avgScore: solved ? Math.round(Number(h.scoreTotal ?? 0) / solved) : 0,
    firstAccusations: first,
  };
};

export const saveAvatar = async (user: string, url: string | undefined) => {
  if (url) await redis.hSet(avatarKey, { [user]: url });
};

export const getBoard = async (n: number, user: string | null) => {
  const top = await redis.zRange(boardKey(n), 0, 9);
  const entries: LeaderEntry[] = [];
  for (const t of top) {
    const avatar = await redis.hGet(avatarKey, t.member);
    entries.push({
      username: t.member,
      score: 100 - Math.floor(t.score / 100000),
      seconds: t.score % 100000,
      ...(avatar ? { avatar } : {}),
    });
  }
  let you: { rank: number; score: number; seconds: number } | undefined;
  if (user) {
    const [rank, raw] = await Promise.all([redis.zRank(boardKey(n), user), redis.zScore(boardKey(n), user)]);
    if (rank !== undefined && raw !== undefined) {
      you = { rank: rank + 1, score: 100 - Math.floor(raw / 100000), seconds: raw % 100000 };
    }
  }
  return { entries, ...(you ? { you } : {}) };
};

// Case numbering: the latest posted case number lives in redis.
export const nextCaseNumber = async (): Promise<number> => redis.incrBy('latestCase', 1);
export const latestCaseNumber = async (): Promise<number> => Number((await redis.get('latestCase')) ?? 0);
