'use client';

import { useEffect, useEffectEvent, type ButtonHTMLAttributes } from 'react';
import { INSTRUMENT_SECONDARY_CONTROL_CLASS } from '@/components/ui/instrument';

type ReplayProps = Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'onClick'> & {
  playing: boolean;
  onClick: () => void;
  stillText: string;
};

/** For a replay whose whole result is already visible in the still drawing. */
export function FigureReplayButton({ playing, onClick, stillText, ...button }: ReplayProps) {
  const stopReplay = useEffectEvent(onClick);
  useEffect(() => {
    if (!playing || typeof window.matchMedia !== 'function') return;
    const query = window.matchMedia('(prefers-reduced-motion: reduce)');
    const stopIfReduced = () => { if (query.matches) stopReplay(); };
    query.addEventListener('change', stopIfReduced);
    stopIfReduced();
    return () => query.removeEventListener('change', stopIfReduced);
  }, [playing]);

  return (
    <>
      <button {...button} onClick={onClick} data-replay-motion="" className={INSTRUMENT_SECONDARY_CONTROL_CLASS} />
      <span data-replay-still="" className="hidden font-sans text-sm text-text-dim motion-reduce:inline">{stillText}</span>
    </>
  );
}
