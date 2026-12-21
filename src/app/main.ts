import { render, h } from 'preact';
import { App } from '../ui/App';
import { game } from './game';
import { ui } from './store';
import '../ui/style.css';

const root = document.getElementById('app');
if (root) render(h(App, {}), root);

// With ?debug=1 the game is reachable from the console and from browser tests.
if (game.debug) Object.assign(window, { dungeon: { game, ui } });
