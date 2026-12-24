/** What you're short of for something, and one word to press that puts it right. */
import { GOODS, type Price } from '../data';
import { listed, lower, num, shortfall, type Shortfall, type Sim } from '../sim';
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
