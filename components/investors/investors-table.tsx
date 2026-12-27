import { IntentLink } from '@/components/ui/intent-link';
import { NumberText } from '@/components/ui/number-text';
import { PHONE_END } from '@/components/ui/phone-rows';
import {
  filterNames,
  monthText,
  sectorOptions,
  type Investor,
  type LedRound,
} from '@/lib/investors-page';
import { SECTOR_LABELS } from '@/lib/rounds';
import { ROUNDS_PAGE_PATH } from '@/lib/rounds-page';
import { cx } from '@/lib/utils';
import { InvestorsList } from './investors-list';

/**
 * One row per investor, its rounds inside it. Rows come from
 * lib/investors-page.ts; no name, count or amount is typed here.
 */

/**
 * From 1024 px a round's facts stand in columns under their own heads; on
 * a narrower screen they run on in one muted line under the company.
 */
const ROUND_GRID =
  'lg:grid lg:grid-cols-[minmax(0,1fr)_9rem_7.5rem_4.5rem_14rem] lg:gap-x-6';

const UNKNOWN = 'not disclosed';

/** A comma that a narrow screen shows; in columns only a reader who copies or listens needs it. */
const Comma = () => <span className="lg:sr-only">, </span>;

/** A fact, or what is missing: beside other facts "not disclosed" has to say of what. */
function Fact({ children, noun, className }: { children: string; noun?: string; className?: string }) {
  const unknown = children === UNKNOWN;
  return (
    <span className={cx(unknown ? 'text-text-dim' : 'lg:text-text', className)}>
      {unknown && noun ? <span className="lg:sr-only">{noun} </span> : null}
      {children}
    </span>
  );
}

function RoundLine({ round }: { round: LedRound }) {
  return (
    <li data-led-round={round.key} className={ROUND_GRID}>
      <span className="max-lg:block">
        {/* A plain link: the browser marks the row it lands on (:target), which the router's own step does not. */}
        <a className="ink-link" data-brand-control-id="control:link-focus" href={round.href}>
          {round.company}
        </a>
        {round.announced ? <span className="text-[13px] text-text-dim"> announced</span> : null}
      </span>
      <span className="text-text-dim max-lg:text-[13px] max-lg:text-pretty max-lg:block lg:contents">
        <span className="sr-only">: </span>
        <Fact noun="type">{round.type}</Fact>
        <Comma />
        <span className={cx('lg:text-right', round.amount === UNKNOWN ? 'text-text-dim' : 'lg:text-text')}>
          {round.amount === UNKNOWN ? (
            <Fact noun="amount">{round.amount}</Fact>
          ) : (
            <NumberText>{round.amount}</NumberText>
          )}
        </span>
        <Comma />
        <Fact noun="date" className="whitespace-nowrap">{monthText(round)}</Fact>
        <Comma />
        <span>{SECTOR_LABELS[round.sector]}</span>
      </span>
    </li>
  );
}

function InvestorRow({ investor }: { investor: Investor }) {
  return (
    <tr id={investor.id} data-investor={investor.name} className="group scroll-mt-24">
      {/* Search indexes the investors, not their companies: those have pages and rows of their own. */}
      <th
        scope="row"
        data-pagefind-body
        className="text-left font-medium text-text group-target:font-semibold group-target:underline group-target:decoration-1 group-target:underline-offset-[3px] lg:w-[14rem]"
      >
        {investor.name}
        {/* Keeps the name apart from the next one in the search index. */}
        <span className="sr-only">. </span>
      </th>
      <td className={cx('text-right text-text sm:w-[4rem]', PHONE_END)}>
        <NumberText>{investor.closed}</NumberText>
      </td>
      <td className="max-sm:col-span-full">
        <ul className="flex flex-col gap-2 max-sm:mt-1 lg:gap-1">
          {investor.rounds.map((round) => (
            <RoundLine key={round.key} round={round} />
          ))}
        </ul>
      </td>
    </tr>
  );
}

const HEAD = (
  <tr>
    <th scope="col" data-phone-head="" className="text-left">
      Investor
    </th>
    <th scope="col" data-phone-head="" className={cx('text-right', PHONE_END)}>
      Rounds
    </th>
    <th scope="col" className="text-left">
      <span className={cx('block', ROUND_GRID)}>
        <span>Company</span>
        <Comma />
        <span>Round</span>
        <Comma />
        <span className="lg:text-right">Amount</span>
        <Comma />
        <span>Month</span>
        <Comma />
        <span>Sector</span>
      </span>
    </th>
  </tr>
);

export function InvestorsTable({ list, rounds }: { list: readonly Investor[]; rounds: readonly LedRound[] }) {
  const announced = rounds.some((round) => round.announced);
  return (
    <InvestorsList
      sectors={sectorOptions(rounds)}
      rows={list.map((investor) => ({
        id: investor.id,
        names: filterNames(investor),
        sectors: [...new Set(investor.rounds.map((round) => round.sector))],
        row: <InvestorRow key={investor.id} investor={investor} />,
      }))}
      head={HEAD}
      caption={
        <>
          The Rounds column counts closed rounds led or co-led.
          {announced ? ' A round marked announced has not closed and is not counted.' : null} Amounts are in the
          currency announced. Each company links to its record on{' '}
          <IntentLink className="ink-link" data-brand-control-id="control:link-focus" href={ROUNDS_PAGE_PATH}>
            Recent rounds
          </IntentLink>{' '}
          or the{' '}
          <IntentLink className="ink-link" data-brand-control-id="control:link-focus" href="/market-map/">
            market map
          </IntentLink>
          , which names the source and any caveat.
        </>
      }
    />
  );
}
