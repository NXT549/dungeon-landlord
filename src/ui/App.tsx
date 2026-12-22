import { Textures } from '../render/art/Textures';
import { Piece } from '../render/board/pieces';

/** A hex of the board, with somebody's plans for it. */
const Plot = () => (
  <svg class="plot" viewBox="-44 -56 88 84" aria-hidden="true">
    <path d="M0-28 36-14V14L0 28-36 14V-14z" transform="translate(0 6)" fill="#c2a47c" />
    <path d="M0-28 36-14V14L0 28-36 14V-14z" fill="#fffaf0" />
    <path d="M0-25 33-12.500V12.500L0 25-33 12.500V-12.500z" fill="#a9c77d" />
    <Piece id="oak" x={-20} y={-3} />
    <Piece id="poplar" x={21} y={-4} />
    <Piece id="cottage" x={0} y={9} />
    <Piece id="cabbages" x={12} y={17} size={0.6} />
  </svg>
);

export function App() {
  return (
    <>
      <Textures />
      <main class="cover">
        <Plot />
        <h1>Freehold</h1>
        <p>A medieval colony, run at a profit.</p>
      </main>
    </>
  );
}
