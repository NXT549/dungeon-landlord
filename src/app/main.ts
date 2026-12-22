import { h, render } from 'preact';
import { App } from '../ui/App';
import '../ui/style.css';

const root = document.getElementById('app');
if (root) render(h(App, {}), root);
