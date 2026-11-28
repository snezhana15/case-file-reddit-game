import './index.css';

import { requestExpandedMode } from '@devvit/web/client';
import { StrictMode, useEffect, useState } from 'react';
import { createRoot } from 'react-dom/client';
import type { SplashResponse } from '../shared/types';

const statusLine = (s: SplashResponse) => {
  if (s.status === 'solved') return 'You closed this case ✅';
  if (s.status === 'failed') return 'This one went cold 🥶';
  if (s.status === 'playing') return 'Investigation in progress…';
  return 'Five suspects. Four exhibits. One culprit.';
};

export const Splash = () => {
  const [s, setS] = useState<SplashResponse | null>(null);

  useEffect(() => {
    void fetch('/api/splash')
      .then((r) => r.json())
      .then((d: SplashResponse) => setS(d))
      .catch(() => setS(null));
  }, []);

  return (
    <div className="h-full flex items-center justify-center p-4">
      <div className="folder w-full max-w-md p-5 pt-7">
        <div className="folder-tab">CASE FILE {s ? `#${s.number}` : ''}</div>
        <div className="stamp stamp-red absolute right-4 top-4 !text-[11px]">Confidential</div>
        <div className="mono text-[11px] tracking-[0.2em] text-[var(--muted)]">DAILY FORENSICS MYSTERY</div>
        <h1 className="text-[24px] leading-tight font-bold mt-1 mb-1 pr-24">{s?.title ?? 'Loading case…'}</h1>
        {s && <div className="mono text-[12px] text-[var(--muted)]">📍 {s.location}</div>}
        <p className="text-[14px] mt-3 mb-4">{s ? statusLine(s) : ' '}</p>
        <button
          className="btn btn-red w-full !py-4"
          onClick={(e) => requestExpandedMode(e.nativeEvent, 'game')}
        >
          {s?.status === 'solved' || s?.status === 'failed' ? 'View the verdict' : 'Open the case file'}
        </button>
        {s && (
          <div className="flex justify-between mono text-[11px] text-[var(--muted)] mt-3">
            <span>{s.solvedCount} detectives solved it</span>
            {s.streak > 0 && <span>Your streak: {s.streak}🔥</span>}
          </div>
        )}
      </div>
    </div>
  );
};

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <Splash />
  </StrictMode>
);
