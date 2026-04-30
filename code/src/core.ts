/**
 * This module handles the main game loop, which involves updating the game state and drawing it to the screen.
 */

import { Cauliflowa } from './game';
import input from './input';
import camera from './rendering/camera';
import renderer from './rendering/renderer';

// Create the game!
const game = new Cauliflowa();

const FPS: number = 60;
const FRAME_MS: number = 1000 / FPS;

let previousUpdateTimestamp = 0;

/**
 * Called every animation frame by the browser
 * @param timestampMilis
 */
function frame(timestampMilis: number) {
  const delta = timestampMilis - previousUpdateTimestamp;

  // Only update logic at 60 fps
  if (delta > FRAME_MS) {
    update();

    // synchronize timestamps
    previousUpdateTimestamp = timestampMilis - (delta % FRAME_MS);
  }

  draw();

  // schedule next frame
  window.requestAnimationFrame(frame);
}

/**
 * Updates the game!
 */
function update() {
  camera.applyInput();
  game.update();

  // Update the previous input at the end of the update loop.
  input.updateInputs();
}

/**
 * Draws the game!
 */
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
  game,
};
