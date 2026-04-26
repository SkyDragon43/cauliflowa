import './style.css';

import { GardenGame } from './game.ts';

// setup elements
document.querySelector<HTMLDivElement>('#app')!.innerHTML = `
<div id="garden"></div>
`


// setup and start game
export let game: GardenGame = new GardenGame(document.querySelector<HTMLDivElement>("#garden")!);
game.start();