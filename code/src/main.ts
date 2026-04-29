/**
 * Main entry point.
 */

import './styles/main.css';

import assets from './assets.ts';

// setup elements
document.querySelector<HTMLDivElement>('#app')!.innerHTML = `
<div id="garden"></div>
`;

// load assets
await assets.loadAssets();

// setup and start game, import game here so we can load assets before
export const game = new (await import('./game.ts')).GardenGame(
  document.querySelector<HTMLDivElement>('#garden')!,
);
game.start();
