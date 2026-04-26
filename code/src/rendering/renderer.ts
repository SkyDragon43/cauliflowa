import { mat4 } from "gl-matrix";
import * as twgl from "twgl.js";
import type { GardenGame } from "../game";





// Initialize resizing canvas
export const canvas: HTMLCanvasElement = (function (): HTMLCanvasElement {
    let canvas: HTMLCanvasElement = document.createElement('canvas');
    //set id of canvas
    canvas.id = "canvas";

    //Set initial size of canvas to whole window
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;

    //Resize canvas when window resizes
    addEventListener('resize', (_) => {
        canvas.width = window.innerWidth;
        canvas.height = window.innerHeight;
    });

    return canvas;
})();
export const gl: WebGL2RenderingContext = canvas.getContext('webgl2')!;


export default { renderGame, canvas, gl }


const vertexShaders = import.meta.glob<true, string, {default:string}>("../assets/shaders/*.vsh", {'query': '?raw', eager: true });
const fragmentShaders = import.meta.glob<true, string, {default:string}>("../assets/shaders/*.fsh", {'query': '?raw', eager: true });
const shaderCache = new Map<string, twgl.ProgramInfo>();

export function getShader(name: string) {
    if (name in shaderCache) {
        return shaderCache.get(name)!;
    }

    let vertex = vertexShaders[`../assets/shaders/${name}.vsh`];
    let fragment = fragmentShaders[`../assets/shaders/${name}.fsh`];

    let program = twgl.createProgramInfo(gl, [vertex.default, fragment.default]);
    shaderCache.set(name, program);
    return program;
}

const shaderProgram: twgl.ProgramInfo = getShader("pos_color");
const posColTex: twgl.ProgramInfo = getShader("pos_color_texture");

const texture = twgl.createTexture(gl, {'src': new URL('../assets/hero.png', import.meta.url).href})
const texture2 = twgl.createTexture(gl, {'src': new URL('../assets/textures/grass.png', import.meta.url).href})

function renderGame(game: GardenGame) {
    // Clear the canvas
    gl.clearColor(1.0, 0.5, 0.5, 1.0);
    gl.clearDepth(1.0);
    gl.enable(gl.DEPTH_TEST);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);

    // point clamp for pixels!
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST);

    const width = gl.canvas.width;
    const height = gl.canvas.height;
    
    const projectionMatrix = mat4.create();
    mat4.ortho(projectionMatrix, 0, width, height, 0, -20, 20);

    const modelViewMatrix = mat4.create();

    const uniforms = {
        uModelViewMatrix: modelViewMatrix,
        uProjectionMatrix: projectionMatrix
    };
    
    gl.viewport(0, 0, width, height);
    gl.useProgram(posColTex.program);
    
    const arrays = {
        vertexPosition: {numComponents:3, data:[0, 0, 0, 100, 0, 0, 0, 100, 0]},
        vertexColor: {numComponents:4, data:[1,1,1,1,1,1,1,1,1,1,1,1]},
        texCoord: {numComponents:2, data:[0, 0, 1, 0, 0, 1]}
    };
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, texture2);
    //gl.bindTexture(gl.TEXTURE0, texture);

    const bufferInfo = twgl.createBufferInfoFromArrays(gl, arrays);
    twgl.setUniforms(posColTex, uniforms);
    twgl.setBuffersAndAttributes(gl, posColTex, bufferInfo);
    twgl.drawBufferInfo(gl, bufferInfo);    
}
