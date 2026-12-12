'use client';

import { useEffect, useEffectEvent, type ButtonHTMLAttributes } from 'react';
import { INSTRUMENT_SECONDARY_CONTROL_CLASS } from '@/components/ui/instrument';

type ReplayProps = Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'onClick'> & {
  playing?: boolean;
  onMotionReduced?: () => void;
  onClick: () => void;
  stillText?: string;
};

/** For a replay whose whole result is already visible in the still drawing. */
export function FigureReplayButton({ playing = false, onClick, onMotionReduced, stillText, ...button }: ReplayProps) {
  const settle = useEffectEvent(onMotionReduced ?? onClick);
  const observe = playing || onMotionReduced !== undefined;
  useEffect(() => {
    if (!observe || typeof window.matchMedia !== 'function') return;
    const query = window.matchMedia('(prefers-reduced-motion: reduce)');
    const stopIfReduced = () => { if (query.matches) settle(); };
    query.addEventListener('change', stopIfReduced);
    stopIfReduced();
    return () => query.removeEventListener('change', stopIfReduced);
  }, [observe]);

  return (
    <>
      <button {...button} onClick={onClick} data-replay-motion="" className={INSTRUMENT_SECONDARY_CONTROL_CLASS} />
      {stillText && <span data-replay-still="" className="hidden font-sans text-sm text-text-dim motion-reduce:inline">{stillText}</span>}
    </>
  );
}
