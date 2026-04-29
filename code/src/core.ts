/**
 * This module handles the main game loop, which involves updating the game state and drawing it to the screen.
 */

import { GardenGame } from './game';
import camera from './rendering/camera';
import renderer from './rendering/renderer';

// setup and start game, import game here so we can load assets before
export const game = new GardenGame(
  document.querySelector<HTMLDivElement>('#garden')!,
);

const FPS: number = 60;
const FRAME_MS: number = 1000 / FPS;

let previousUpdateTimestamp = 0;

function frame(timestampMilis: number) {
  const delta = timestampMilis - previousUpdateTimestamp;
  if (delta > FRAME_MS) {
    update();

    // synchronize timestamps
    previousUpdateTimestamp = timestampMilis - (delta % FRAME_MS);
  }

  draw();

  // schedule next frame
  window.requestAnimationFrame(frame);
}

function update() {
  game.update();
}
function draw() {
  camera.updateCamera();

  renderer.renderGame(game);
}

export default {
  /**
   * Starts the main game loop.
   */
  startLoop() {
    window.requestAnimationFrame(frame);
  },
};
