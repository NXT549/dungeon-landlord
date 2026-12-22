/** An hour at a time. The order here is the order of the day in DESIGN.md. */
import { B } from '../data';
import { buildHour, upkeepOf } from './build';
import { daylight, dayOf, hourOf, now, pay, seasonNo, watched } from './core';
import { payDues, post, win } from './crown';
import { draw, news } from './events';
import { goals } from './goals';
import { house } from './homes';
import { closeDay, closeSeason, netWorth } from './ledger';
import { collect, interest } from './loans';
import { marketDay, standingOrders } from './market';
import { arrive, evening } from './people';
import { onTheRoad, resend, visitors } from './trade';
import type { Sim } from './types';
import { shareOut, workHour } from './work';

/** Runs the game on by so many hours. Stops dead when it's over. */
export function step(sim: Sim, ticks = 1): void {
  for (let i = 0; i < ticks && !sim.s.over; i++) watched(sim, () => hour(sim));
}

function hour(sim: Sim): void {
  const { s } = sim;
  s.tick++;
  const h = hourOf(s.tick);
  if (h === 0) midnight(sim);
  if (s.over) return;
  if (h === B.DAWN[now(sim)]) dawn(sim);
  if (daylight(s.tick)) {
    buildHour(sim, B.DAYLIGHT[now(sim)]);
    for (const b of s.buildings) workHour(sim, b);
  }
  if (h === B.NOON) standingOrders(sim);
  if (h === B.EVENING) evening(sim);
  onTheRoad(sim);
  news(sim);
  goals(sim);
  if (s.settlers.length === 0) end(sim, 'empty');
}

function dawn(sim: Sim): void {
  arrive(sim, dayOf(sim.s.tick));
  house(sim, B.MOVES);
  shareOut(sim);
  visitors(sim);
  resend(sim);
}

/** The day just gone is settled up, and then the new one starts. */
function midnight(sim: Sim): void {
  const { s } = sim;
  marketDay(sim);
  for (const b of s.buildings) pay(sim, 'upkeep', -upkeepOf(b));
  interest(sim);
  collect(sim);
  post(sim);
  const season = seasonNo(s.tick);
  const turned = season !== seasonNo(s.tick - 1);
  if (turned) payDues(sim);
  closeDay(sim);
  if (turned) {
    closeSeason(sim, season - 1);
    draw(sim);
    sim.out.push({ t: 'season', n: season });
  }
  s.broke = s.coin < 0 ? s.broke + 1 : 0;
  if (s.broke >= B.GRACE) end(sim, 'broke');
  else if (netWorth(sim) >= B.PRINCE) win(sim, 'prince');
}

function end(sim: Sim, how: 'broke' | 'empty'): void {
  sim.s.over = how;
  sim.out.push({ t: 'over', how });
}
