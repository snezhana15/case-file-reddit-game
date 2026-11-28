import './index.css';

import { StrictMode, useCallback, useEffect, useState, type MouseEvent } from 'react';
import { createRoot } from 'react-dom/client';
import { canRunAsUser, showShareSheet, showToast } from '@devvit/web/client';
import {
  MAX_ACCUSATIONS,
  OPEN_COST,
  WRONG_COST,
  type GameResponse,
  type LeaderboardResponse,
} from '../shared/types';
import { Avatar, EvidenceCard, formatTime } from './ui';

const HOWTO_KEY = 'casefile:howto-seen';

const readSeen = () => {
  try {
    return localStorage.getItem(HOWTO_KEY) === '1';
  } catch {
    return false;
  }
};
const markSeen = () => {
  try {
    localStorage.setItem(HOWTO_KEY, '1');
  } catch {
    /* storage unavailable */
  }
};

const post = async (url: string, body?: object): Promise<Response> =>
  fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body ?? {}),
  });

const shareText = (g: GameResponse): string => {
  const used = g.state.used ?? g.state.opened;
  const files = Array.from({ length: g.case.totalEvidence }, (_, i) => (i < used ? '📂' : '📁')).join('');
  const marks = g.state.wrong.map(() => '❌').join('') + (g.state.status === 'solved' ? '✅' : '');
  const line =
    g.state.status === 'solved'
      ? `Solved · ${g.state.score} pts · ${g.profile.streak}-day streak`
      : 'Cold case 🥶';
  return `🗂️ Case File #${g.case.number}\n${files} ${marks}\n${line}`;
};

const HowTo = ({ onClose }: { onClose: () => void }) => (
  <div className="fixed inset-0 z-50 bg-black/70 flex items-center justify-center p-4" onClick={onClose}>
    <div className="folder max-w-sm w-full p-5 pt-6 fade-in" onClick={(e) => e.stopPropagation()}>
      <div className="folder-tab">HOW TO PLAY</div>
      <h2 className="text-xl font-bold m-0 mb-3">You are the forensic examiner.</h2>
      <ol className="text-[14px] leading-snug pl-5 m-0 flex flex-col gap-2">
        <li>Read the briefing and the suspects. Their notes matter.</li>
        <li>
          Exhibit A is free. Each extra exhibit costs <b>{OPEN_COST} pts</b>.
        </li>
        <li>
          Tap a suspect and accuse. A wrong accusation costs <b>{WRONG_COST} pts</b>. You get{' '}
          <b>{MAX_ACCUSATIONS}</b>.
        </li>
        <li>A new case drops every day. Solve in a row to build your streak and earn a detective rank flair.</li>
      </ol>
      <button className="btn btn-red w-full mt-4" onClick={onClose}>
        Start investigating
      </button>
    </div>
  </div>
);

const Results = ({ g }: { g: GameResponse }) => {
  const [board, setBoard] = useState<LeaderboardResponse | null>(null);
  const [commented, setCommented] = useState(false);
  const solved = g.state.status === 'solved';
  const culprit = g.case.suspects.find((s) => s.id === g.reveal?.culprit);
  const stats = g.stats;
  const firstTotal = stats ? Object.values(stats.firstAccusations).reduce((a, b) => a + b, 0) : 0;

  useEffect(() => {
    void fetch('/api/leaderboard')
      .then((r) => r.json())
      .then((d: LeaderboardResponse) => setBoard(d))
      .catch(() => setBoard({ entries: [] }));
  }, []);

  const share = async () => {
    try {
      await showShareSheet({ text: shareText(g), title: `Case File #${g.case.number}` });
    } catch {
      try {
        await navigator.clipboard.writeText(shareText(g));
        showToast('Result copied');
      } catch {
        showToast('Could not share');
      }
    }
  };

  const copyFallback = async () => {
    try {
      await navigator.clipboard.writeText(shareText(g));
      showToast('Result copied. Paste it in the comments!');
    } catch {
      showToast('Could not post');
    }
  };

  const comment = async (e: MouseEvent) => {
    let allowed: boolean;
    try {
      allowed = await canRunAsUser(e.nativeEvent);
    } catch {
      allowed = false;
    }
    if (!allowed) {
      await copyFallback();
      return;
    }
    const res = await post('/api/comment', { text: shareText(g) + '\n\n*(no spoilers)*' });
    if (res.ok) {
      setCommented(true);
      showToast('Result posted to the comments');
    } else {
      const d: { message?: string } = await res.json().catch(() => ({}));
      if (d.message === 'You already posted your result') showToast(d.message);
      else await copyFallback();
    }
  };

  return (
    <section className="flex flex-col gap-4 fade-in">
      <div className="folder p-4 pt-6 text-center">
        <div className="folder-tab">VERDICT</div>
        <div className={`stamp stamp-drop text-[20px] ${solved ? 'stamp-green' : 'stamp-red'}`}>
          {solved ? 'Case Closed' : 'Cold Case'}
        </div>
        <p className="mt-3 mb-1 text-[15px]">
          The culprit was <b>{culprit?.name}</b>, {culprit?.role}.
        </p>
        <p className="text-[14px] leading-snug m-0 text-left paper rounded p-3 mt-2">{g.reveal?.solution}</p>
        <div className="grid grid-cols-3 gap-2 mt-3 mono text-center">
          <div className="paper rounded p-2">
            <div className="text-[22px] font-bold">{g.state.score}</div>
            <div className="text-[10px] text-[var(--muted)]">POINTS</div>
          </div>
          <div className="paper rounded p-2">
            <div className="text-[22px] font-bold">{g.profile.streak}🔥</div>
            <div className="text-[10px] text-[var(--muted)]">STREAK</div>
          </div>
          <div className="paper rounded p-2">
            <div className="text-[12px] font-bold leading-tight pt-1">{g.profile.rank}</div>
            <div className="text-[10px] text-[var(--muted)]">RANK</div>
          </div>
        </div>
        <pre className="mono text-[13px] mt-3 mb-0 whitespace-pre-wrap">{shareText(g)}</pre>
        <div className="flex gap-2 mt-3">
          <button className="btn btn-dark flex-1" onClick={share}>
            Share
          </button>
          <button className="btn btn-red flex-1" onClick={(e) => void comment(e)} disabled={commented}>
            {commented ? 'Posted' : 'Post to comments'}
          </button>
        </div>
        <p className="mono text-[11px] text-[var(--muted)] mt-2 mb-0">Come back tomorrow for Case #{g.case.number + 1}.</p>
      </div>

      {stats && (
        <div className="folder p-4 pt-6">
          <div className="folder-tab">THE SQUAD ROOM</div>
          <p className="mono text-[12px] m-0 mb-2">
            {stats.played} detectives opened this file · {stats.solved} solved it
            {stats.solved > 0 ? ` · avg ${stats.avgScore} pts` : ''}
          </p>
          <div className="text-[13px] font-bold mb-1">Who did people accuse first?</div>
          <div className="flex flex-col gap-1">
            {g.case.suspects.map((s) => {
              const n = stats.firstAccusations[s.id] ?? 0;
              const pct = firstTotal ? Math.round((n / firstTotal) * 100) : 0;
              const isCulprit = s.id === g.reveal?.culprit;
              return (
                <div key={s.id} className="flex items-center gap-2 mono text-[12px]">
                  <div className="w-24 truncate">{s.name.split(' ')[0]}</div>
                  <div className="flex-1 h-4 bg-black/10 rounded overflow-hidden">
                    <div
                      className="h-full"
                      style={{ width: `${pct}%`, background: isCulprit ? 'var(--green)' : 'var(--muted)' }}
                    />
                  </div>
                  <div className="w-9 text-right">{pct}%</div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      <div className="folder p-4 pt-6">
        <div className="folder-tab">TOP DETECTIVES TODAY</div>
        {!board && <p className="mono text-[12px] m-0">Loading…</p>}
        {board && board.entries.length === 0 && <p className="mono text-[12px] m-0">Be the first to close this case.</p>}
        <ol className="m-0 p-0 list-none flex flex-col gap-1">
          {board?.entries.map((e, i) => (
            <li key={e.username} className="flex items-center gap-2 mono text-[12px] paper rounded px-2 py-1">
              <span className="w-5 font-bold">{i + 1}</span>
              {e.avatar ? (
                <img src={e.avatar} alt="" className="w-6 h-6 rounded-full object-cover bg-black/10" />
              ) : (
                <span className="w-6" />
              )}
              <span className="flex-1 truncate">u/{e.username}</span>
              <span className="font-bold">{e.score}</span>
              <span className="text-[var(--muted)] w-12 text-right">{formatTime(e.seconds)}</span>
            </li>
          ))}
        </ol>
        {board?.you && board.you.rank > 10 && (
          <p className="mono text-[12px] mt-2 mb-0">
            You: #{board.you.rank} · {board.you.score} pts · {formatTime(board.you.seconds)}
          </p>
        )}
      </div>
    </section>
  );
};

export const App = () => {
  const [g, setG] = useState<GameResponse | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [selected, setSelected] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [shake, setShake] = useState(false);
  const [howTo, setHowTo] = useState(!readSeen());

  useEffect(() => {
    void fetch('/api/game')
      .then(async (r) => {
        if (!r.ok) throw new Error(`HTTP ${r.status}`);
        const d: GameResponse = await r.json();
        setG(d);
      })
      .catch(() => setError('Could not load the case file.'));
  }, []);

  const act = useCallback(async (url: string, body?: object) => {
    setBusy(true);
    try {
      const res = await post(url, body);
      const d: GameResponse & { message?: string } = await res.json();
      if (!res.ok) {
        showToast(d.message ?? 'Something went wrong');
        return null;
      }
      setG(d);
      return d;
    } finally {
      setBusy(false);
    }
  }, []);

  const openNext = () => void act('/api/open');

  const accuse = async () => {
    if (!selected || !g) return;
    const before = g.state.wrong.length;
    const d = await act('/api/accuse', { suspectId: selected });
    if (d && d.state.wrong.length > before) {
      setShake(true);
      setTimeout(() => setShake(false), 400);
      if (d.state.status === 'playing') showToast('Wrong suspect. They have an alibi.');
    }
    setSelected(null);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  if (error) return <div className="p-6 text-[var(--manila)] mono">{error}</div>;
  if (!g) return <div className="p-6 text-[var(--manila)] mono">Pulling the file…</div>;

  const done = g.state.status !== 'playing';
  const loggedOut = !g.username;
  const accusationsLeft = MAX_ACCUSATIONS - g.state.wrong.length;
  const nextIndex = g.evidence.length;
  const sealedCount = g.case.totalEvidence - g.evidence.length;

  return (
    <div className="max-w-xl mx-auto px-3 pt-5 pb-10 flex flex-col gap-6">
      {howTo && (
        <HowTo
          onClose={() => {
            markSeen();
            setHowTo(false);
          }}
        />
      )}

      <header className="flex items-start justify-between gap-3 text-[var(--manila)]">
        <div>
          <div className="mono text-[11px] tracking-[0.25em] opacity-70">CASE FILE #{g.case.number}</div>
          <h1 className="text-[24px] leading-tight font-bold m-0">{g.case.title}</h1>
          <div className="mono text-[12px] opacity-70 mt-1">📍 {g.case.location}</div>
        </div>
        <button className="mono text-[12px] underline opacity-80 shrink-0 mt-1" onClick={() => setHowTo(true)}>
          How to play
        </button>
      </header>

      {!done && (
        <div className={`flex items-center justify-between mono text-[12px] text-[var(--manila)] ${shake ? 'shake' : ''}`}>
          <span>
            Points: <b className="text-[16px]">{g.state.score}</b>
          </span>
          <span>
            Accusations:{' '}
            {Array.from({ length: MAX_ACCUSATIONS }, (_, i) => (
              <span
                key={i}
                className="inline-block w-3 h-3 rounded-full ml-1 align-middle border-2 border-[var(--manila)]"
                style={{ background: i < accusationsLeft ? 'var(--red)' : 'transparent' }}
              />
            ))}
          </span>
        </div>
      )}

      {done && <Results g={g} />}

      <section className="folder p-4 pt-6">
        <div className="folder-tab">BRIEFING</div>
        <p className="m-0 text-[15px] leading-snug">{g.case.briefing}</p>
      </section>

      <section className="flex flex-col gap-3">
        <h2 className="mono text-[12px] tracking-[0.2em] text-[var(--manila)] m-0">EVIDENCE</h2>
        {g.evidence.map((ev, i) => (
          <EvidenceCard key={i} ev={ev} index={i} />
        ))}
        {!done &&
          Array.from({ length: sealedCount }, (_, i) => {
            const isNext = i === 0;
            return (
              <div key={i} className="sealed rounded-md p-3 flex items-center justify-between gap-3">
                <div className="mono text-[12px] font-bold text-[var(--muted)]">
                  EXHIBIT {String.fromCharCode(65 + nextIndex + i)} · SEALED
                </div>
                {isNext && (
                  <button className="btn btn-dark !py-2" onClick={openNext} disabled={busy || loggedOut}>
                    Open −{OPEN_COST}
                  </button>
                )}
              </div>
            );
          })}
      </section>

      <section className="flex flex-col gap-3">
        <div className="redstring" />
        <h2 className="mono text-[12px] tracking-[0.2em] text-[var(--manila)] m-0">SUSPECTS</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
          {g.case.suspects.map((s, i) => {
            const cleared = g.state.wrong.includes(s.id);
            const isCulprit = done && g.reveal?.culprit === s.id;
            return (
              <button
                key={s.id}
                disabled={done || cleared || loggedOut}
                onClick={() => setSelected(selected === s.id ? null : s.id)}
                className={`suspect paper rounded-md p-2.5 flex gap-3 items-start text-left relative ${
                  selected === s.id ? 'selected' : ''
                } ${cleared ? 'cleared' : ''}`}
              >
                <Avatar suspect={s} index={i} />
                <div className="min-w-0">
                  <div className="font-bold text-[15px] leading-tight">{s.name}</div>
                  <div className="mono text-[11px] text-[var(--muted)]">{s.role}</div>
                  <div className="text-[13px] leading-snug mt-1">{s.note}</div>
                </div>
                {cleared && <span className="stamp stamp-red stamp-drop absolute right-2 top-2 !text-[10px]">Cleared</span>}
                {isCulprit && <span className="stamp stamp-green stamp-drop absolute right-2 top-2 !text-[10px]">Guilty</span>}
              </button>
            );
          })}
        </div>
      </section>

      {!done && !loggedOut && (
        <div className="sticky bottom-0 -mx-3 px-3 pt-3 pb-3 bg-[var(--desk-dark)]/95 border-t border-black/40">
          <button className="btn btn-red w-full !py-4 !text-[15px]" disabled={!selected || busy} onClick={accuse}>
            {selected
              ? `Accuse ${g.case.suspects.find((s) => s.id === selected)?.name}`
              : 'Select a suspect to accuse'}
          </button>
        </div>
      )}
      {loggedOut && (
        <p className="mono text-[12px] text-[var(--manila)] text-center">Log in to Reddit to open evidence and make an accusation.</p>
      )}
    </div>
  );
};

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>
);
