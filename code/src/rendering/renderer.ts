import * as twgl from "twgl.js";
import type { GardenGame } from "../game";
import webgl from "../webgl";
import { renderWorld } from "./world_renderer";

const gl = webgl.gl;

const shaderProgram: twgl.ProgramInfo = webgl.getShader("pos_color");
const posColTex: twgl.ProgramInfo = webgl.getShader("pos_color_texture");

function renderGame(game: GardenGame) {
    // Clear the canvas
    gl.clearColor(1.0, 0.5, 0.5, 1.0);
    gl.clearDepth(1.0);
    gl.enable(gl.DEPTH_TEST);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);

    // point clamp for pixels!
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST); 

    renderWorld(game.world);
}


export default {renderGame}