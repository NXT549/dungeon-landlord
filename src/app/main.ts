import { render, h } from 'preact';
import { BUSINESSES, CLERK, LAYERS, MARSHAL, MORT, RIVALS } from '../data';
import { sitFor } from '../render/art';
import { App } from '../ui/App';
import { game } from './game';
import { keepOffline } from './offline';
import { ui } from './store';
import '../ui/style.css';

const root = document.getElementById('app');
if (root) render(h(App, {}), root);

const everybody = [
  MORT,
  ...BUSINESSES.flatMap((b) => [b.art, b.manager?.art]),
  ...LAYERS.map((l) => l.steward?.art),
  CLERK.art,
  ...RIVALS.map((r) => r.art),
  MARSHAL.art,
];
for (const art of everybody) if (art) void sitFor(art);

keepOffline();

// With ?debug=1 the game is reachable from the console and from browser tests.
if (game.debug) Object.assign(window, { dungeon: { game, ui } });
