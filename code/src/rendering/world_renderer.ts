import { mat4, vec3 } from "gl-matrix";
import assets from "../assets";
import tiles from "../garden/tiles";
import type { World } from "../garden/world";
import { twgl } from "../twgl";
import webgl from "../webgl";


const gl = webgl.gl;

const renderScale = 32;


const tileBuffer = (() => {
    const arrays = {
        vertexPosition: {numComponents:3, data:[0, 0, 0, renderScale, 0, 0, 0, renderScale, 0, 0, renderScale, 0, renderScale, 0, 0, renderScale, renderScale, 0]},
        vertexColor: {numComponents:4, data:[1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1]},
        texCoord: {numComponents:2, data:[0, 0, 1, 0, 0, 1, 0, 1, 1, 0, 1, 1]}
    };
    const buffer = twgl.createBufferInfoFromArrays(gl, arrays);
    return buffer;
})();
const posColTex: twgl.ProgramInfo = webgl.getShader("pos_color_texture");

export function renderWorld(world: World) {
    const width = gl.canvas.width;
    const height = gl.canvas.height;
    
    const projectionMatrix = mat4.create();
    mat4.ortho(projectionMatrix, 0, width, height, 0, -20, 20);

    const uniforms = {
        uModelViewMatrix: mat4.create(),
        uProjectionMatrix: projectionMatrix
    };
    
    gl.viewport(0, 0, width, height);
    gl.useProgram(posColTex.program);
    gl.activeTexture(gl.TEXTURE0);
    

    
    
    
    for (let y = world.height - 1; y >= 0; y--) {
        const yoffset = y * world.width;
        for (let x = world.width - 1; x >= 0; x--) {
            const index = yoffset + x;
            const tile = tiles.tileFromId(world.tiles[index]);

            if (tile !== tiles.air) {
                mat4.fromTranslation(uniforms.uModelViewMatrix, vec3.fromValues(x * renderScale, y * renderScale, 0));
                twgl.setUniforms(posColTex, uniforms);
                
                gl.bindTexture(gl.TEXTURE_2D, assets.getTexture(tile.name));
                twgl.setBuffersAndAttributes(gl, posColTex, tileBuffer);
                twgl.drawBufferInfo(gl, tileBuffer);   
            }
        }
    }
}