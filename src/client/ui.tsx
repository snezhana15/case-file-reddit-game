import type { Evidence, Suspect } from '../shared/types';

const COLORS = ['#7a4b3a', '#3d5a6c', '#5b6b3a', '#6b3d5e', '#8a6a2e'];

export const initials = (name: string) =>
  name
    .replace(/^Dr\.\s*/, '')
    .split(' ')
    .map((p) => p[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

export const Avatar = ({ suspect, index }: { suspect: Suspect; index: number }) => (
  <div className="avatar" style={{ background: COLORS[index % COLORS.length] }}>
    {initials(suspect.name)}
  </div>
);

export const EvidenceCard = ({ ev, index }: { ev: Evidence; index: number }) => (
  <div className="paper rounded-md p-3 fade-in">
    <div className="flex items-baseline justify-between gap-2">
      <div className="mono text-[11px] font-bold tracking-widest text-[var(--red)]">
        EXHIBIT {String.fromCharCode(65 + index)}
      </div>
      <div className="mono text-[10px] text-[var(--muted)] text-right">{ev.source}</div>
    </div>
    <div className="font-bold text-[17px] mt-1 mb-2">{ev.title}</div>
    {ev.kind === 'log' && (
      <div className="overflow-x-auto">
        <table className="mono text-[12px] w-full border-collapse">
          <thead>
            <tr>
              {ev.columns.map((c) => (
                <th key={c} className="text-left border-b border-[#bfae8a] pb-1 pr-3 text-[var(--muted)] font-bold">
                  {c}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {ev.rows.map((r, i) => (
              <tr key={i} className="odd:bg-[rgba(0,0,0,0.03)]">
                {r.map((cell, j) => (
                  <td key={j} className="py-1 pr-3 align-top">
                    {cell}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    )}
    {ev.kind === 'meta' && (
      <dl className="mono text-[12px] grid grid-cols-[auto_1fr] gap-x-3 gap-y-1">
        {ev.rows.map(([k, v]) => (
          <div key={k} className="contents">
            <dt className="text-[var(--muted)]">{k}</dt>
            <dd className="m-0 font-bold">{v}</dd>
          </div>
        ))}
      </dl>
    )}
    {ev.kind === 'chat' && (
      <div className="flex flex-col gap-1.5">
        {ev.lines.map((l, i) => (
          <div key={i} className="mono text-[12px] bg-white/60 rounded px-2 py-1 border border-[#e2d6bb]">
            <span className="font-bold">{l.from}</span>{' '}
            <span className="text-[var(--muted)]">{l.time}</span>
            {l.deleted && <span className="ml-1 text-[10px] text-[var(--red)]">[RECOVERED]</span>}
            <div className={l.deleted ? 'deleted-msg' : ''}>{l.text}</div>
          </div>
        ))}
      </div>
    )}
    {ev.kind === 'note' && <p className="text-[14px] leading-snug m-0">{ev.text}</p>}
  </div>
);

export const formatTime = (s: number) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
