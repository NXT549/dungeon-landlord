import Phaser from 'phaser';
import { DungeonScene, MAP_H, MAP_W } from './scene';

/**
 * Puts the map into `parent`. The game is drawn at up to twice its logical size, so it stays sharp
 * when the map is shown large or on a high-density screen, and scaled to fit the parent.
 */
export function mountMap(parent: HTMLElement): () => void {
  const shown = parent.clientWidth || MAP_W;
  const dpr = typeof devicePixelRatio === 'number' ? devicePixelRatio : 1;
  const zoom = Math.min(2, Math.max(1, Math.round(((shown * dpr) / MAP_W) * 2) / 2));
  const game = new Phaser.Game({
    type: Phaser.AUTO,
    parent,
    width: MAP_W * zoom,
    height: MAP_H * zoom,
    backgroundColor: '#1a1420',
    banner: false,
    disableContextMenu: true,
    // The game makes its own sounds; Phaser doesn't need an AudioContext of its own.
    audio: { noAudio: true },
    scale: { mode: Phaser.Scale.FIT, autoCenter: Phaser.Scale.CENTER_BOTH },
    render: { antialias: true, roundPixels: false },
    scene: [new DungeonScene(zoom)],
  });
  return () => game.destroy(true);
}
