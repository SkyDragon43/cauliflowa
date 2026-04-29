import * as twgl from "twgl.js";
import type { GardenGame } from "../game";
import input, { InteractMode } from "../input";
import webgl from "../webgl";
import world_renderer from "./world_renderer";

const gl = webgl.gl;

const shaderProgram: twgl.ProgramInfo = webgl.getShader("pos_color");
const posColTex: twgl.ProgramInfo = webgl.getShader("pos_color_texture");

function renderGame(game: GardenGame) {
    // Clear the canvas
    gl.clearColor(1.0, 0.5, 0.5, 0.0);
    gl.clearDepth(1.0);
    gl.enable(gl.DEPTH_TEST);
    gl.enable(gl.BLEND)
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);

    world_renderer.renderWorld(game.world, input.mouseRightDown || game.interact_mode === InteractMode.NONE || !webgl.canvas.hovered ? undefined : {x: input.tileX, y: input.tileY});

}


export default {renderGame}