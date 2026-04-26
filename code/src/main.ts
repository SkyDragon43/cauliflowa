import './style.css';

import assets from './assets.ts';
import { GardenGame } from './game.ts';

// setup elements
document.querySelector<HTMLDivElement>('#app')!.innerHTML = `
<div id="garden"></div>
`

// load assets
await assets.loadAssets();

// setup and start game
export let game: GardenGame = new GardenGame(document.querySelector<HTMLDivElement>("#garden")!);
game.start();