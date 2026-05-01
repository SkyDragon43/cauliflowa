/**
 * This module handles rendering the game state.
 */
import type { Cauliflowa } from '../game';
import input, { InteractMode } from '../input';
import webgl, { gl } from '../webgl';
import world_renderer from './world_renderer';

/**
 * Renders the game to the screen/canvas
 * @param game The game to draw
 */
function renderGame(game: Cauliflowa) {
  // Clear the canvas
  gl.clearColor(1.0, 0.5, 0.5, 0.0);
  gl.enable(gl.BLEND);
  gl.clear(gl.COLOR_BUFFER_BIT);

  // Draw the world!
  world_renderer.renderWorld(
    game.world,

    // Determine whether to draw the selector tile
    input.mouseRightDown ||
      game.interact_mode === InteractMode.NONE ||
      !webgl.canvas.hovered
      ? undefined
      : { x: input.tileX, y: input.tileY },
  );
}

export default { renderGame };
