import { Hono } from 'hono';
import type { Context as HonoContext } from 'hono';
import { context, reddit, redis } from '@devvit/web/server';
import { getCase } from '../cases';
import {
  accuse,
  getBoard,
  getProfile,
  getState,
  getStats,
  openNext,
  saveAvatar,
  startState,
  toPublic,
} from '../core/game';
import type { GameResponse, LeaderboardResponse, PlayerState, SplashResponse } from '../../shared/types';

type ErrorResponse = { status: 'error'; message: string };

export const api = new Hono();

const caseNumber = (): number => {
  const n = Number(context.postData?.caseNumber ?? 1);
  return Number.isFinite(n) && n > 0 ? Math.floor(n) : 1;
};

const fail = (c: HonoContext, message: string, code: 400 | 401 = 400) =>
  c.json<ErrorResponse>({ status: 'error', message }, code);

const buildGame = async (n: number, user: string | null, state: PlayerState): Promise<GameResponse> => {
  const c = getCase(n);
  const done = state.status !== 'playing';
  return {
    case: toPublic(n),
    evidence: c.evidence.slice(0, done ? c.evidence.length : state.opened),
    state,
    profile: user ? await getProfile(user) : { streak: 0, best: 0, solved: 0, rank: 'Civilian' },
    username: user,
    ...(done ? { reveal: { culprit: c.culprit, solution: c.solution }, stats: await getStats(n) } : {}),
  };
};

api.get('/splash', async (c) => {
  const n = caseNumber();
  const user = context.username ?? null;
  const cs = getCase(n);
  const [state, stats, profile] = await Promise.all([
    user ? getState(n, user) : Promise.resolve(null),
    getStats(n),
    user ? getProfile(user) : Promise.resolve(null),
  ]);
  return c.json<SplashResponse>({
    number: n,
    title: cs.title,
    location: cs.location,
    status: state?.status ?? 'new',
    solvedCount: stats.solved,
    streak: profile?.streak ?? 0,
  });
});

api.get('/game', async (c) => {
  const n = caseNumber();
  const user = context.username ?? null;
  if (!user) {
    // Logged-out readers can look at the briefing and the first clue.
    const preview: PlayerState = { opened: 1, wrong: [], status: 'playing', score: 100, startedAt: Date.now() };
    return c.json<GameResponse>(await buildGame(n, null, preview));
  }
  await saveAvatar(user, context.snoovatar);
  const state = await startState(n, user);
  return c.json<GameResponse>(await buildGame(n, user, state));
});

api.post('/open', async (c) => {
  const user = context.username;
  if (!user) return fail(c, 'Log in to play', 401);
  const n = caseNumber();
  const state = await openNext(n, user);
  return c.json<GameResponse>(await buildGame(n, user, state));
});

api.post('/accuse', async (c) => {
  const user = context.username;
  if (!user) return fail(c, 'Log in to play', 401);
  const n = caseNumber();
  const body = await c.req.json<{ suspectId?: string }>();
  if (!body.suspectId) return fail(c, 'suspectId is required');
  try {
    const result = await accuse(n, user, body.suspectId);
    if (result.finished && result.correct) await setFlair(user, result.profile.rank, result.profile.streak);
    return c.json<GameResponse>(await buildGame(n, user, result.state));
  } catch (e) {
    return fail(c, e instanceof Error ? e.message : 'Could not accuse');
  }
});

api.get('/leaderboard', async (c) => {
  const n = caseNumber();
  return c.json<LeaderboardResponse>(await getBoard(n, context.username ?? null));
});

// Posts a spoiler-free result comment from the player's own account.
api.post('/comment', async (c) => {
  const user = context.username;
  const postId = context.postId;
  if (!user || !postId) return fail(c, 'Log in to comment', 401);
  const n = caseNumber();
  const state = await getState(n, user);
  if (!state || state.status === 'playing') return fail(c, 'Finish the case first');
  const posted = await redis.get(`case:${n}:commented:${user}`);
  if (posted) return fail(c, 'You already posted your result');
  const { text } = await c.req.json<{ text?: string }>();
  if (!text || text.length > 400) return fail(c, 'Invalid comment');
  try {
    await reddit.submitComment({ id: postId, text, runAs: 'USER' });
    await redis.set(`case:${n}:commented:${user}`, '1');
    return c.json({ status: 'ok' });
  } catch (e) {
    console.error('comment failed', e);
    return fail(c, 'Could not post comment');
  }
});

const setFlair = async (user: string, rank: string, streak: number) => {
  try {
    await reddit.setUserFlair({
      subredditName: context.subredditName,
      username: user,
      text: `🔎 ${rank} · ${streak}-day streak`,
      backgroundColor: '#2b2118',
      textColor: 'light',
    });
  } catch (e) {
    // Flair needs the app to be a moderator; the game works without it.
    console.error('flair failed', e);
  }
};
