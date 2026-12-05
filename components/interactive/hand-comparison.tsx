'use client';

import { useId, useMemo, useState } from 'react';
import { useCitationLookup } from '@/components/article/citation-records';
import { TableScroll } from '@/components/ui';
import { useHydrated } from '@/components/ui/use-hydrated';
import {
  INSTRUMENT_TOGGLE_CLASS,
  InstrumentFigure,
  InstrumentReadout,
  InstrumentReset,
  PresetGroup,
} from '@/components/ui/instrument';
import { FigureStage, StageCallout } from '@/components/motion/figure-frame';
import {
  DEFAULT_HAND_SORT,
  DEXTEROUS_HANDS,
  TRAINING_BET_LABEL,
  defaultDirectionFor,
  sortHands,
  type DexterousHand,
  type HandSortKey,
  type SortDirection,
} from '@/lib/dexterous-hands';
import { cx } from '@/lib/utils';

/**
 * Configurations from the dexterity module, drawn as
 * cards with three plain-words specs each: how many ways the hand can move
 * (degrees of freedom), the lightest touch it can feel (tactile
 * threshold) and its price. A spec the maker has not published shows as a
 * grey "not disclosed" stamp, so the pattern the module argues from is
 * visible at a glance. The ORCA Base has no tactile sensor and therefore
 * no threshold to rank. The Touch and Shadow have measured thresholds and prices.
 *
 * Unitree's $29,900 is the price of the whole H2 robot, not of a hand. Its
 * card shows the hand price as not disclosed with the whole-robot figure
 * labelled beneath, and the "Lowest price" order compares hand prices only,
 * so the whole robot never ranks as the cheapest hand. The full spec table
 * with actuation, training bet, sources and dates is in "How this was made".
 */

/** Rows whose listed price covers more than the hand. */
const isWholeRobotPrice = (hand: DexterousHand) => hand.costNote === 'whole robot';

const SORT_PRESETS: ReadonlyArray<{ id: HandSortKey; label: string }> = [
  { id: 'dof', label: 'Active motions' },
  { id: 'tactile', label: 'Lightest touch felt' },
  { id: 'cost', label: 'Lowest price' },
];

const SORT_DESCRIPTION: Record<HandSortKey, Record<SortDirection, string>> = {
  dof: {
    desc: 'most active motions first, unspecified counts last',
    asc: 'fewest active motions first, unspecified counts last',
  },
  tactile: {
    asc: 'lightest touch felt first',
    desc: 'lightest touch felt last',
  },
  cost: { asc: 'lowest hand price first', desc: 'highest hand price first' },
};

const SORT_NOTE: Record<HandSortKey, string> = {
  dof: 'Active motions can be driven separately. Other joints can move with them.',
  tactile: 'A smaller force means a lighter touch. The ORCA Base has no fingertip sensors.',
  cost: 'ORCA lists starting prices. Shadow’s 2022 quote included support. Unitree’s price covers a whole robot.',
};

const TABLE_HEADER_CELL = 'px-3 py-2 text-left font-sans text-sm font-medium text-text-dim';
const TABLE_CELL = 'px-3 py-2 align-top';

/** Rows in display order. Price order compares hand prices only. */
function orderedHands(key: HandSortKey, direction: SortDirection): DexterousHand[] {
  if (key !== 'cost') return sortHands(DEXTEROUS_HANDS, key, direction);
  const handOnly = DEXTEROUS_HANDS.map((hand) =>
    isWholeRobotPrice(hand) ? { ...hand, costSort: null } : hand,
  );
  return sortHands(handOnly, key, direction).map(
    (row) => DEXTEROUS_HANDS.find((hand) => hand.id === row.id) as DexterousHand,
  );
}

/**
 * Dim italic text for a spec the maker has not published. No border: an
 * outlined chip would be a surface plane the registry does not own.
 */
function NotDisclosed() {
  return (
    <span data-hand-gap="" className="whitespace-nowrap italic text-text-dim">
      not disclosed
    </span>
  );
}

function SourceLink({ id, label }: { id: string; label: string }) {
  const citationFor = useCitationLookup();
  const citation = citationFor(id);
  if (!citation) {
    return <span className="text-text-dim">{label}</span>;
  }
  return (
    <a
      data-brand-control-id="control:link-focus"
      href={citation.url}
      target="_blank"
      rel="noopener"
      className="inline-flex min-h-6 items-center whitespace-nowrap underline-offset-2"
    >
      {label}
    </a>
  );
}

function HandCard({ hand, selected }: { hand: DexterousHand; selected: boolean }) {
  const wholeRobot = isWholeRobotPrice(hand);
  return (
    <li
      data-testid={`hand-card-${hand.id}`}
      data-selected={selected || undefined}
      className="m-0! flex gap-3 pt-2"
    >
      <div className="min-w-0 flex-1">
        <div className={cx('text-text', selected && 'font-semibold')}>{hand.name}</div>
        <div className="text-text-dim">{hand.maker}</div>
        <dl className="m-0 mt-1.5 grid grid-cols-[auto_1fr] gap-x-3 gap-y-1 sm:grid-cols-1">
          <div className="contents sm:block">
            <dt className="text-text-dim">Joint motions</dt>
            <dd className="m-0 text-text">{hand.dofDisplay}</dd>
          </div>
          <div className="contents sm:block">
            <dt className="text-text-dim">Lightest touch felt</dt>
            <dd className="m-0 text-text">{hand.tactileDisplay ?? <NotDisclosed />}</dd>
          </div>
          <div className="contents sm:block">
            <dt className="text-text-dim">Price of the hand</dt>
            <dd className="m-0 text-text">
              {hand.costDisplay && !wholeRobot ? (
                hand.costDisplay
              ) : (
                <NotDisclosed />
              )}
              {!wholeRobot && hand.costNote && (
                <span className="block text-text-dim">{hand.costNote}</span>
              )}
              {wholeRobot ? (
                <span data-testid="whole-robot-price" className="block text-text-dim">
                  Whole robot: {hand.costDisplay}
                </span>
              ) : null}
            </dd>
          </div>
        </dl>
      </div>
    </li>
  );
}

export function HandComparison({ className }: { className?: string }) {
  const hydrated = useHydrated();
  const [sort, setSort] = useState<{
    key: HandSortKey;
    direction: SortDirection;
  }>(DEFAULT_HAND_SORT);
  const [selectedIds, setSelectedIds] = useState<ReadonlySet<string>>(
    new Set(),
  );

  const captionId = useId();
  const rows = useMemo(() => orderedHands(sort.key, sort.direction), [sort]);
  const selected = DEXTEROUS_HANDS.filter((hand) => selectedIds.has(hand.id));

  function toggleSelect(id: string) {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
      }
      return next;
    });
  }

  function reset() {
    setSort(DEFAULT_HAND_SORT);
    setSelectedIds(new Set());
  }

  const readout = `${rows.length} hands, ${SORT_DESCRIPTION[sort.key][sort.direction]}${
    selected.length > 0 ? `, ${selected.length} selected` : ''
  }`;

  return (
    <InstrumentFigure
      figureId="hand-comparison"
      data-testid="hand-comparison"
      className={className}
      kicker="Dexterous hands"
      heading="Two hands list both a price and a touch threshold"
      controls={hydrated && (
        <PresetGroup<HandSortKey>
          label="Sort by"
          presets={SORT_PRESETS}
          value={sort.key}
          onChange={(key) => setSort({ key, direction: defaultDirectionFor(key) })}
          testId="hand-sort"
        />
      )}
      adjust={hydrated && (
        <>
          <button
            data-brand-control-id="control:secondary-action"
            type="button"
            onClick={() =>
              setSort((prev) => ({
                key: prev.key,
                direction: prev.direction === 'asc' ? 'desc' : 'asc',
              }))
            }
            className={INSTRUMENT_TOGGLE_CLASS}
          >
            Reverse the order
          </button>
          <div role="group" aria-label="Compare hands" className="grid basis-full gap-1">
            <span className="text-text-dim">Compare hands</span>
            <div className="flex flex-wrap gap-1.5">
              {DEXTEROUS_HANDS.map((hand) => (
                <button
                  key={hand.id}
                  data-brand-control-id="control:selection"
                  type="button"
                  aria-pressed={selectedIds.has(hand.id)}
                  aria-label={`Select ${hand.name} for comparison`}
                  onClick={() => toggleSelect(hand.id)}
                  className={INSTRUMENT_TOGGLE_CLASS}
                >
                  {hand.name}
                </button>
              ))}
            </div>
          </div>
          <div data-testid="hand-comparison-selection" className="basis-full">
            {selected.length === 0 ? (
              <p className="m-0 text-text-dim">Select hands to compare their trade-offs.</p>
            ) : (
              <ul className="m-0! flex flex-col gap-2 p-0!">
                {selected.map((hand) => (
                  <li key={hand.id} className="m-0! max-w-[65ch] text-text-dim">
                    <span className="font-medium text-text">{hand.name}.</span> {hand.tradeoff}
                  </li>
                ))}
              </ul>
            )}
          </div>
          <InstrumentReset onClick={reset} />
        </>
      )}
      stage={
        <FigureStage
          footer={
            <InstrumentReadout data-testid="hand-comparison-readout">{readout}</InstrumentReadout>
          }
        >
          <div className="px-3 pt-3 pb-2 font-sans text-sm leading-snug">
            <StageCallout data-testid="hand-gap-note">
              {SORT_NOTE[sort.key]}
            </StageCallout>
            <ul
              data-testid="hand-cards"
              className="m-0! mt-2 grid list-none grid-cols-1 gap-x-4 gap-y-3 p-0! sm:grid-cols-2 md:grid-cols-3"
            >
              {rows.map((hand) => (
                <HandCard key={hand.id} hand={hand} selected={selectedIds.has(hand.id)} />
              ))}
            </ul>
          </div>
        </FigureStage>
      }
      caption="Shadow drives 20 motions across 24 joints. Both ORCA hands drive 17. Only the Touch senses fingertip force. Unitree lists 16 active motions."
      method={
        <>
          <p>
            The cited Tesla, Figure and Phoenix sources give a design or generation total.
            The active-motion sort leaves those entries at the end in either direction.
            Touch thresholds come from separate tests. Figure describes the weight of three grams,
            about 29 millinewtons. Shadow gives a range starting at 0.2 newtons.
            ORCA specifies a minimum of 0.1 newtons for the Touch. The Base has no fingertip
            sensors and stays below hands with a measured threshold in either sort direction.
            ORCA lists current starting prices. The Shadow quote included support in 2022. Unitree&apos;s $29,900 buys the base H2 robot. Hand prices have their own sort.
          </p>
          <TableScroll labelledBy={captionId} className="pt-1">
            <table className="w-full min-w-[560px] border-collapse text-left font-sans text-sm text-text">
              <caption id={captionId} className="text-left text-text-dim">
                Hand configurations with their degrees of freedom, tactile threshold, cost,
                actuation, training bet and sources, in the order the cards show.
              </caption>
              <thead>
                <tr data-ui="table-heading" className="border-b border-border-strong">
                  <th scope="col" className={TABLE_HEADER_CELL}>Hand</th>
                  <th
                    scope="col"
                    aria-sort={sort.key === 'dof' ? (sort.direction === 'asc' ? 'ascending' : 'descending') : undefined}
                    className={TABLE_HEADER_CELL}
                  >
                    Joint motions
                  </th>
                  <th
                    scope="col"
                    aria-sort={sort.key === 'tactile' ? (sort.direction === 'asc' ? 'ascending' : 'descending') : undefined}
                    className={TABLE_HEADER_CELL}
                  >
                    Tactile threshold
                  </th>
                  <th
                    scope="col"
                    aria-sort={sort.key === 'cost' ? (sort.direction === 'asc' ? 'ascending' : 'descending') : undefined}
                    className={TABLE_HEADER_CELL}
                  >
                    Cost
                  </th>
                  <th scope="col" className={TABLE_HEADER_CELL}>Training bet</th>
                  <th scope="col" className={TABLE_HEADER_CELL}>Source</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((hand) => (
                  <tr
                    key={hand.id}
                    data-testid={`hand-row-${hand.id}`}
                    data-selected={selectedIds.has(hand.id) || undefined}
                    data-ui="table-row" className="border-b border-border-strong last:border-b-0"
                  >
                    <th scope="row" className={cx(TABLE_CELL, 'min-w-[150px] font-normal')}>
                      <span className="block font-medium">{hand.name}</span>
                      <span className="block text-text-dim">
                        {hand.maker} · {hand.actuation}
                      </span>
                      {!hydrated && <span className="mt-1 block text-text-dim">{hand.tradeoff}</span>}
                    </th>
                    <td className={cx(TABLE_CELL, 'min-w-28 tabular-nums')}>{hand.dofDisplay}</td>
                    <td className={cx(TABLE_CELL, 'min-w-28 tabular-nums')}>
                      {hand.tactileDisplay ? (
                        <>
                          {hand.tactileDisplay}
                          {hand.tactileNote ? (
                            <span className="block text-text-dim">{hand.tactileNote}</span>
                          ) : null}
                        </>
                      ) : (
                        <span className="text-text-dim">not disclosed</span>
                      )}
                    </td>
                    <td className={cx(TABLE_CELL, 'whitespace-nowrap tabular-nums')}>
                      {hand.costDisplay ? (
                        <>
                          {hand.costDisplay}
                          {hand.costNote ? (
                            <span className="block text-text-dim">{hand.costNote}</span>
                          ) : null}
                        </>
                      ) : (
                        <span className="text-text-dim">not disclosed</span>
                      )}
                    </td>
                    <td className={cx(TABLE_CELL, 'text-text-dim')}>{TRAINING_BET_LABEL[hand.bet]}</td>
                    <td className={TABLE_CELL}>
                      <span className="block">
                        <SourceLink id={hand.sourceId} label={hand.sourceLabel} />
                      </span>
                      {hand.secondarySourceId && hand.secondarySourceLabel ? (
                        <span className="block">
                          <SourceLink id={hand.secondarySourceId} label={hand.secondarySourceLabel} />
                        </span>
                      ) : null}
                      {hand.tactileSourceId && hand.tactileSourceLabel ? (
                        <span className="block">
                          <SourceLink id={hand.tactileSourceId} label={hand.tactileSourceLabel} />
                        </span>
                      ) : null}
                      <span className="block whitespace-nowrap text-text-dim">{hand.asOf}</span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </TableScroll>
        </>
      }
    />
  );
}
