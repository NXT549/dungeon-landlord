/** What you're short of for something, and one word to press that puts it right. */
import { GOODS, type Price } from '../data';
import { listed, lower, num, shortfall, type Result, type Shortfall, type Sim } from '../sim';
import { Cost, Press } from './bits';
import { act } from './control';
import { marks } from './say';

export const missing = (s: Shortfall): string => `You’re ${listed(s.goods.map(([g, n]) => `${num(n)} ${lower(GOODS[g].name)}`))} short.`;

/** Buys the lot, one good after another. The merchants keep separate books. */
export const buyRest = (s: Shortfall): void => s.goods.forEach(([good, qty]) => act({ t: 'buy', good, qty }));

/** Nothing at all, unless it can be put right by paying for it. */
export function Short({ sim, price }: { sim: Sim; price: Price }) {
  const s = shortfall(sim, price);
  return (
    s && (
      <>
        {missing(s)}{' '}
        <button type="button" class="link" onClick={() => buyRest(s)}>
          Buy the rest for {marks(s.marks)}
        </button>
      </>
    )
  );
}

interface PayProps {
  sim: Sim;
  label: string;
  can: Result;
  price: Price;
  go: () => void;
  note: string;
  main?: boolean;
  /** For one that leaves another to pay for in its place. */
  once?: boolean;
}

/** Something to spend on, with a word about it, or the reason it can't be done. */
export const Pay = ({ sim, label, can, price, go, note, main = false, once = false }: PayProps) => (
  <>
    <Press main={main} once={once} can={can.ok} sum={<Cost sim={sim} price={price} />} go={go}>
      {label}
    </Press>
    <p class="soft">{can.ok ? note : shortfall(sim, price) ? <Short sim={sim} price={price} /> : can.why}</p>
  </>
);
