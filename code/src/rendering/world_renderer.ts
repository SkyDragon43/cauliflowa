import { mat4, vec3 } from "gl-matrix";
import assets, { type Atlas } from "../assets";
import tiles, { Tile } from "../garden/tiles";
import type { World } from "../garden/world";
import { twgl } from "../twgl";
import webgl from "../webgl";
import camera from "./camera";


const gl = webgl.gl;

const renderScale = 16;
const baseTileArrays = {
        vertexPosition: {numComponents:3, data:[0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 1, 0, 1, 0, 0, 1, 1, 0]},
        vertexColor: {numComponents:4, data:[1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1]},
        texCoord: {numComponents:2, data:[0, 0, 1, 0, 0, 1, 0, 1, 1, 0, 1, 1]}
    };

const posColTex: twgl.ProgramInfo = webgl.getShader("pos_color_texture");


function addTileToBuffer(tile: Tile, textureAtlas: Atlas, x: number, y: number, depth: number, arrays: { vertexPosition: { numComponents: number; data: any[]; }; vertexColor: { numComponents: number; data: any[]; }; texCoord: { numComponents: number; data: any[]; }; }) {


    if (tile !== tiles.air) {
        const tileTexture = textureAtlas.getTexture(tile.name);

        const tileVertices = baseTileArrays.vertexPosition.data.map((v, i) => {
            const index = i % 3;
            if (index == 0) {
                return (v + x) * renderScale;
            } else if (index == 1) {
                return (v + y) * renderScale;
            }
            return v + depth;
        });
        const tileUV = baseTileArrays.texCoord.data.map((v, i) => {
            const index = i % 2;
            if (index == 0) {
                return (v * tileTexture.width + tileTexture.x) / textureAtlas.width;
            }
            return (v * tileTexture.height + tileTexture.y) / textureAtlas.height;
        });
        arrays.vertexPosition.data.push(...tileVertices);
        arrays.texCoord.data.push(...tileUV);
        arrays.vertexColor.data.push(...baseTileArrays.vertexColor.data);
    }
}
function buildWorldBuffer(world: World) {

    const arrays = {
        vertexPosition: {
            numComponents: 3,
            data: new Array(),
        },
        vertexColor: {
            numComponents: 4,
            data: new Array(),
        },
        texCoord: {
            numComponents: 2,
            data: new Array(),
        }
    }

    const textureAtlas = assets.getAtlas("textures");

    for (let y = world.height - 1; y >= 0; y--) {
        const yoffset = y * world.width;
        for (let x = world.width - 1; x >= 0; x--) {
            const index = yoffset + x;
            const background = tiles.tileFromId(world.background[index]);
            const object = tiles.tileFromId(world.objects[index]);

            addTileToBuffer(background, textureAtlas, x, y, 0, arrays);
            addTileToBuffer(object, textureAtlas, x, y, 1, arrays);
        }
    }

    return twgl.createBufferInfoFromArrays(webgl.gl, arrays);
}
function renderWorld(world: World) {
    const width = gl.canvas.width;
    const height = gl.canvas.height;
    
    const projectionMatrix = mat4.create();
    mat4.ortho(projectionMatrix, 0, width, height, 0, -20, 20);

    const modelMatrix = mat4.create();
    const scale = 2;
    // scale and translate origin to center
    mat4.translate(modelMatrix, modelMatrix, vec3.fromValues(-camera.x * renderScale, -camera.y * renderScale, 0))
    mat4.scale(modelMatrix, modelMatrix, vec3.fromValues(scale, scale, 1));
    //mat4.translate(modelMatrix, modelMatrix, vec3.fromValues(gl.canvas.width/2/scale, gl.canvas.height/2/scale, 0))

    const uniforms = {
        uModelViewMatrix: modelMatrix,
        uProjectionMatrix: projectionMatrix
    };
    
    gl.viewport(0, 0, width, height);
    gl.useProgram(posColTex.program);
    gl.activeTexture(gl.TEXTURE0);
    

    const tileAsset = assets.getAtlas("textures");
    gl.bindTexture(gl.TEXTURE_2D, tileAsset.atlas);
    

    // point clamp for pixels!
    // gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST); 
    // gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST);
    
    const worldBuffer = buildWorldBuffer(world);
    twgl.setUniforms(posColTex, uniforms);

    twgl.setBuffersAndAttributes(gl, posColTex, worldBuffer);
    twgl.drawBufferInfo(gl, worldBuffer);   
}

export default {
    renderScale, renderWorld
}