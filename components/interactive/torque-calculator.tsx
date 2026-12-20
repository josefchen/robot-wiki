'use client';

import { useState, type ReactNode } from 'react';
import { CopyResult } from '@/components/article/copy-result';
import { useHydrated } from '@/components/ui/use-hydrated';
import { holdingTorque } from '@/lib/arm-torque';

const initial = { length: '40', arm: '0.5', load: '1' };
const fields = [
  { key: 'length', label: 'Length', unit: 'cm', min: 0.1, max: 1000 },
  { key: 'arm', label: 'Arm', unit: 'kg', min: 0, max: 1000 },
  { key: 'load', label: 'Tip load', unit: 'kg', min: 0, max: 1000 },
] as const;
const number = new Intl.NumberFormat('en-US', { maximumFractionDigits: 3 });
function torque(value: number) {
  return value > 0 && value < 0.001 ? '<0.001' : number.format(value);
}

type Props = { sources: string; event?: string; children: ReactNode };

export function TorqueCalculator({ sources, event, children }: Props) {
  const [values, setValues] = useState(initial);
  const ready = useHydrated();
  const invalid = fields.filter(({ key, min, max }) => {
    const n = Number(values[key]);
    return !values[key].trim() || !Number.isFinite(n) || n < min || n > max;
  });
  const { length, arm, load } = values;
  const result = holdingTorque(Number(length), Number(arm), Number(load));
  const text = `A uniform ${length} cm arm of mass ${arm} kg with ${load} kg at the tip needs ${torque(result.total)} N·m at the joint to stay horizontal. Static gravity load only, using 9.81 m/s².`;

  return (
    <div data-pagefind-ignore className="not-prose my-6 font-sans text-base text-text">
      <fieldset disabled={!ready}>
        <legend className="mb-3 font-medium">One horizontal arm</legend>
        <div className="grid max-w-xl grid-cols-3 gap-3 sm:gap-5">
          {fields.map(({ key, label, unit, min, max }) => {
            const error = invalid.some(f => f.key === key);
            return (
              <label key={key} className="grid min-w-0 grid-rows-[1fr_auto] gap-1">
                <span>{label} <span className="block text-text-dim min-[390px]:inline">({unit})</span></span>
                <input type="number" min={min} max={max} step="any" inputMode="decimal"
                  data-brand-control-id="control:input" value={values[key]}
                  aria-invalid={error} aria-describedby={error ? 'torque-error' : undefined}
                  className="min-h-11 w-full min-w-0 border border-line bg-bg px-2 text-lg tabular-nums"
                  onChange={e => setValues({ ...values, [key]: e.currentTarget.value })} />
              </label>
            );
          })}
        </div>
      </fieldset>
      <output aria-live="polite" aria-atomic="true" className="my-4 block tabular-nums">
        {invalid.length ? (
          <span id="torque-error">{invalid.map(f => `${f.label} must be between ${f.min} and ${f.max} ${f.unit}.`).join(' ')}</span>
        ) : (
          <>
            <span className="block text-2xl font-medium">{torque(result.total)} N·m at the joint</span>
            <span className="mt-1 block text-text-dim">
              Load {torque(result.payload)} N·m + arm {torque(result.arm)} N·m
            </span>
          </>
        )}
      </output>
      <div className="flex flex-wrap items-center gap-x-5 gap-y-1">
        {children}
        {invalid.length === 0 && <CopyResult key={text} result={text} sources={sources} event={event} />}
        {ready && <button type="button" data-brand-control-id="control:secondary-action"
          className="ink-link min-h-11 cursor-pointer" onClick={() => setValues(initial)}>Reset</button>}
      </div>
      <noscript>Enable JavaScript to change the example.</noscript>
    </div>
  );
}
