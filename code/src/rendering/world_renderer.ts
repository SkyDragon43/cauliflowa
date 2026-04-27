import { mat4, vec3 } from "gl-matrix";
import assets, { AtlasTexture, type Atlas } from "../assets";
import tiles, { Tile } from "../garden/tiles";
import { Layer, type World } from "../garden/world";
import { twgl } from "../twgl";
import webgl from "../webgl";
import camera from "./camera";


const gl = webgl.gl;

const renderScale = 32;
const baseTileArrays = {
        vertexPosition: {numComponents:3, data:[0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 1, 0, 1, 0, 0, 1, 1, 0]},
        vertexColor: {numComponents:4, data:[1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1]},
        texCoord: {numComponents:2, data:[0, 0, 1, 0, 0, 1, 0, 1, 1, 0, 1, 1]}
    };


const posColTex: twgl.ProgramInfo = webgl.getShader("pos_color_texture");

const worldImage = gl.createTexture();
const fbo = gl.createFramebuffer();

function createTileTexCoords(tileTexture: AtlasTexture, atlas: Atlas) {
    const tileUV = baseTileArrays.texCoord.data.map((v, i) => {
        const index = i % 2;
        if (index == 0) {
            return (v * tileTexture.width + tileTexture.x) / atlas.width;
        }
        return (v * tileTexture.height + tileTexture.y) / atlas.height;
    });
    return tileUV;
}
function createTileVertices(x: number, y: number, depth: number) {
    const tileVertices = baseTileArrays.vertexPosition.data.map((v, i) => {
        const index = i % 3;
        if (index == 0) {
            return (v + x) * renderScale;
        } else if (index == 1) {
            return (v + y) * renderScale;
        }
        return v + depth;
    });
    return tileVertices;
}


const selectedTileBuffer = twgl.createBufferInfoFromArrays(gl, 
    {
        vertexPosition: {numComponents:3, data: createTileVertices(0, 0, 20)},
        vertexColor: {numComponents:4, data:[1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1]},
        texCoord: {numComponents:2, data: createTileTexCoords(assets.getAtlas("tiles").getTexture("selected_tile"), assets.getAtlas("tiles"))}
    }
)
const squareBuffer = twgl.createBufferInfoFromArrays(gl, 
    {
        vertexPosition: {numComponents:3, data: [0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 1, 0, 1, 0, 0, 1, 1, 0]},
        vertexColor: {numComponents:4, data:[1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1]},
        texCoord: {numComponents:2, data:[0, 0, 1, 0, 0, 1, 0, 1, 1, 0, 1, 1]}
    }
)
const worldVertexBuffer = twgl.createBufferInfoFromArrays(gl, {
    vertexPosition:{numComponents:3, data:[]},
    vertexColor:{numComponents:4, data:[]},
    texCoord:{numComponents:2, data:[]}
});

function addTileToBuffer(tile: Tile, textureAtlas: Atlas, x: number, y: number, depth: number, arrays: { vertexPosition: { numComponents: number; data: any[]; }; vertexColor: { numComponents: number; data: any[]; }; texCoord: { numComponents: number; data: any[]; }; }) {


    if (tile !== tiles.air) {
        const tileTexture = textureAtlas.getTexture(tile.name);

        
        arrays.vertexPosition.data.push(...createTileVertices(x, y, depth));
        arrays.texCoord.data.push(...createTileTexCoords(tileTexture, textureAtlas));
        arrays.vertexColor.data.push(...baseTileArrays.vertexColor.data);
    }
}
function updateWorldVertexBuffer(world: World) {

    const minTileX = Math.floor((( - webgl.canvas.width / 2) /camera.scale + renderScale * camera.x) / renderScale);
    const minTileY = Math.floor((( - webgl.canvas.height / 2)/camera.scale + renderScale * camera.y) / renderScale);
    const maxTileX = Math.floor(((   webgl.canvas.width / 2) /camera.scale + renderScale * camera.x) / renderScale);
    const maxTileY = Math.floor(((   webgl.canvas.height / 2)/camera.scale + renderScale * camera.y) / renderScale);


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

    const textureAtlas = assets.getAtlas("tiles");

    for (let y = minTileY; y <= maxTileY; y++) {
        for (let x = minTileX; x <= maxTileX; x++) {
            
            const background = world.getTile(Layer.BACKGROUND, x, y);
            const object = world.getTile(Layer.OBJECTS, x, y);

            addTileToBuffer(background, textureAtlas, x, y, 0, arrays);
            addTileToBuffer(object, textureAtlas, x, y, 1, arrays);
        }
    }
    worldVertexBuffer.numElements = arrays.vertexPosition.data.length / 3;
    twgl.setAttribInfoBufferFromArray(gl, worldVertexBuffer.attribs!.vertexPosition, arrays.vertexPosition);
    twgl.setAttribInfoBufferFromArray(gl, worldVertexBuffer.attribs!.vertexColor, arrays.vertexColor);
    twgl.setAttribInfoBufferFromArray(gl, worldVertexBuffer.attribs!.texCoord, arrays.texCoord);
}
function buildWorldTexture(world: World) {
    const width = world.width * renderScale;
    const height = world.height * renderScale;

    // Create texture
    gl.bindTexture(gl.TEXTURE_2D, worldImage);
    gl.texImage2D(
        gl.TEXTURE_2D,
        0,
        gl.RGBA,
        width,
        height,
        0,
        gl.RGBA,
        gl.UNSIGNED_BYTE,
        null
    );
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);

    // draw to frame buffer
    gl.bindFramebuffer(gl.FRAMEBUFFER, fbo);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, worldImage, 0);
    gl.viewport(0, 0, width, height);

    gl.enable(gl.DEPTH_TEST);
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);

    gl.clearColor(0,0,0,0);
    gl.clearDepth(1);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);


    
    const projectionMatrix = mat4.create();
    const modelViewMatrix = mat4.create();
    mat4.ortho(projectionMatrix, 0, width, 0, height, -20, 20);

    const uniforms = {
        uModelViewMatrix: modelViewMatrix,
        uProjectionMatrix: projectionMatrix
    };
    

    gl.useProgram(posColTex.program);
    gl.activeTexture(gl.TEXTURE0);
    
    const tileAsset = assets.getAtlas("tiles");
    gl.bindTexture(gl.TEXTURE_2D, tileAsset.atlas);
    
    updateWorldVertexBuffer(world);
    
    twgl.setUniforms(posColTex, uniforms);
    twgl.setBuffersAndAttributes(gl, posColTex, worldVertexBuffer);
    twgl.drawBufferInfo(gl, worldVertexBuffer);

    const minTileX = Math.floor((( - webgl.canvas.width / 2) /camera.scale + renderScale * camera.x) / renderScale);
    const minTileY = Math.floor((( - webgl.canvas.height / 2)/camera.scale + renderScale * camera.y) / renderScale);
    const maxTileX = Math.floor(((   webgl.canvas.width / 2) /camera.scale + renderScale * camera.x) / renderScale);
    const maxTileY = Math.floor(((   webgl.canvas.height / 2)/camera.scale + renderScale * camera.y) / renderScale);

    // Draw objects

    for (const obj of world.objects) {
        if (!obj) {
            continue;
        }
        if (obj.x <= minTileX || obj.x >= maxTileX || obj.y <= minTileY || obj.y >= maxTileY) {
            continue;
        }
        mat4.fromTranslation(uniforms.uModelViewMatrix, vec3.fromValues(
            obj.x * renderScale,
            obj.y * renderScale,
            0
        ));
        const color = [1,0.5,0.5,1];
        const testBuff = selectedTileBuffer;
        twgl.setUniforms(posColTex, uniforms);
        twgl.setBuffersAndAttributes(gl, posColTex, testBuff);
        twgl.drawBufferInfo(gl, testBuff);

        // TODO render custom objects
    }
    

    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
}
function renderWorld(world: World, selected?: {x: number, y: number}) {
    // Todo only do this when necessary
    buildWorldTexture(world);
    

    gl.viewport(0, 0, gl.canvas.width, gl.canvas.height);
    gl.useProgram(posColTex.program);
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, worldImage);

    // Create projection matrix
    const projectionMatrix = mat4.create();
    mat4.ortho(projectionMatrix, 0, gl.canvas.width, gl.canvas.height, 0, -20, 20);

    // Create model view matrix
    const modelViewMatrix = mat4.create();
    
    const scale = camera.scale;
    // move to center
    mat4.translate(modelViewMatrix, modelViewMatrix, vec3.fromValues(
        Math.floor(gl.canvas.width / 2),
        Math.floor(gl.canvas.height / 2),
        0
    ));
    // scaled based on camera
    mat4.scale(modelViewMatrix, modelViewMatrix, vec3.fromValues(scale, scale, 1));
    // translate to camera position
    mat4.translate(modelViewMatrix, modelViewMatrix, vec3.fromValues(
        -camera.x * renderScale,
        -camera.y * renderScale,
        0
    ));

    const worldMatrix = mat4.create();
    mat4.scale(worldMatrix, modelViewMatrix, vec3.fromValues(
        world.width * renderScale,
        world.height * renderScale,
        1
    ));
    
    twgl.setUniforms(posColTex, {
        uModelViewMatrix: worldMatrix,
        uProjectionMatrix: projectionMatrix,
    });
    twgl.setBuffersAndAttributes(gl, posColTex, squareBuffer);
    twgl.drawBufferInfo(gl, squareBuffer);

    // Draw selector
    if (selected !== undefined) {
        gl.bindTexture(gl.TEXTURE_2D, assets.getAtlas("tiles").atlas);
        mat4.translate(modelViewMatrix, modelViewMatrix, vec3.fromValues(
            Math.floor(selected.x * renderScale), 
            Math.floor(selected.y * renderScale), 
            0
        ));
        twgl.setUniforms(posColTex, {
            uModelViewMatrix: modelViewMatrix,
            uProjectionMatrix: projectionMatrix,
        });
        twgl.setBuffersAndAttributes(gl, posColTex, selectedTileBuffer);
        twgl.drawBufferInfo(gl, selectedTileBuffer);   
    }

}

export default {
    renderScale, renderWorld
}