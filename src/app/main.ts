import { h, render } from 'preact';
import { drawing } from '../render/spare';
import { App } from '../ui/App';
import { game } from './game';
import { keepCopy } from './offline';
import * as store from './store';

// ?debug=1 puts the game within reach of the console, and of the browser tests.
if (game.debug) Object.assign(window, { freehold: { game, drawing, ...store } });

const root = document.getElementById('app');
if (root) {
  // The lid in index.html has done its job.
  root.replaceChildren();
  render(h(App, {}), root);
  void keepCopy();
}
