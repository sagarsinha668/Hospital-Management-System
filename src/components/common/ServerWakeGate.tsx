import React, { useCallback, useEffect, useRef, useState } from 'react';
import { CheckCircle2, Loader2, Server } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { checkServerHealth } from '@/services/api';
import TicTacToe from './TicTacToe';

// Show the wake screen only if the API has not answered within this time
const SLOW_AFTER_MS = 2000;
const RETRY_EVERY_MS = 3000;
// Re-check when the tab comes back after this long (free Render sleeps after 15 idle minutes)
const RECHECK_AFTER_MS = 14 * 60 * 1000;
const EXPECTED_WAKE_SECONDS = 60;

type Phase = 'checking' | 'waking' | 'ready' | 'idle';

// Shown only if the first health check takes more than a moment (avoids a flash when warm)
const BootSpinner: React.FC = () => {
  const [visible, setVisible] = useState(false);
  useEffect(() => {
    const t = setTimeout(() => setVisible(true), 500);
    return () => clearTimeout(t);
  }, []);
  if (!visible) return null;
  return (
    <div className="flex h-screen w-full items-center justify-center">
      <Loader2 className="h-6 w-6 animate-spin text-slate-400" />
    </div>
  );
};

/**
 * The demo backend runs on a free Render instance that sleeps when idle and needs about a
 * minute to start. Instead of hanging requests, tell the visitor what is happening and give
 * them something to do while it wakes up.
 */
const ServerWakeGate: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [phase, setPhase] = useState<Phase>('checking');
  // Children (and their API calls) mount only after the API first answers
  const [booted, setBooted] = useState(false);
  const [elapsed, setElapsed] = useState(0);
  const lastOk = useRef(0);
  const running = useRef(false);

  // Poll until the API answers. Only async callbacks set state, so it is safe to start from an effect.
  const pollUntilUp = useCallback(async () => {
    if (running.current) return;
    running.current = true;
    const started = Date.now();
    const slowTimer = setTimeout(() => setPhase('waking'), SLOW_AFTER_MS);
    const tick = setInterval(() => setElapsed(Math.round((Date.now() - started) / 1000)), 1000);

    let wasSlow = false;
    while (true) {
      const ok = await checkServerHealth(10000);
      if (Date.now() - started > SLOW_AFTER_MS) wasSlow = true;
      if (ok) break;
      await new Promise((r) => setTimeout(r, RETRY_EVERY_MS));
    }

    clearTimeout(slowTimer);
    clearInterval(tick);
    lastOk.current = Date.now();
    running.current = false;
    setBooted(true);
    // Fast answer: never show anything. Slow answer: tell them it is ready.
    setPhase(wasSlow ? 'ready' : 'idle');
  }, []);

  useEffect(() => {
    const start = setTimeout(pollUntilUp, 0);
    const onVisible = () => {
      if (document.visibilityState !== 'visible' || running.current) return;
      if (Date.now() - lastOk.current <= RECHECK_AFTER_MS) return;
      setElapsed(0);
      pollUntilUp();
    };
    document.addEventListener('visibilitychange', onVisible);
    return () => {
      clearTimeout(start);
      document.removeEventListener('visibilitychange', onVisible);
    };
  }, [pollUntilUp]);

  const show = phase === 'waking' || phase === 'ready';
  const progress = Math.min(95, Math.round((elapsed / EXPECTED_WAKE_SECONDS) * 100));

  return (
    <>
      {booted ? children : phase === 'checking' && <BootSpinner />}
      {show && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-900/50 backdrop-blur-sm p-4" role="dialog" aria-modal="true" aria-labelledby="wake-title">
          <div className="w-full max-w-md rounded-2xl bg-white shadow-2xl p-6 animate-in fade-in zoom-in-95 duration-300">
            {phase === 'waking' ? (
              <>
                <div className="flex items-start gap-3">
                  <div className="h-10 w-10 shrink-0 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center">
                    <Server className="h-5 w-5" />
                  </div>
                  <div>
                    <h2 id="wake-title" className="text-base font-bold text-slate-900 flex items-center gap-2">
                      Starting the server <Loader2 className="h-4 w-4 animate-spin text-indigo-600" />
                    </h2>
                    <p className="text-xs text-slate-600 mt-1 leading-relaxed">
                      This demo runs on a free server that sleeps when nobody is using it. Waking it takes
                      about <strong>1–2 minutes</strong>. The page continues automatically.
                    </p>
                  </div>
                </div>
                <div className="mt-4">
                  <div className="h-1.5 w-full rounded-full bg-slate-100 overflow-hidden">
                    <div className="h-full bg-indigo-500 transition-all duration-1000" style={{ width: `${progress}%` }} />
                  </div>
                  <p className="text-[11px] text-slate-500 mt-1">{elapsed}s elapsed</p>
                </div>
              </>
            ) : (
              <div className="flex items-start gap-3">
                <div className="h-10 w-10 shrink-0 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
                  <CheckCircle2 className="h-5 w-5" />
                </div>
                <div className="flex-1">
                  <h2 id="wake-title" className="text-base font-bold text-slate-900">Server is ready</h2>
                  <p className="text-xs text-slate-600 mt-1">Thanks for waiting. Everything loads normally now.</p>
                </div>
                <Button size="sm" onClick={() => setPhase('idle')} autoFocus>Continue</Button>
              </div>
            )}
            <div className="mt-5 border-t pt-4">
              <p className="text-xs font-semibold text-slate-500 text-center mb-3">Play while you wait</p>
              <TicTacToe />
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default ServerWakeGate;
