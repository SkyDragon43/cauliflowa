/**
 * Loads all assets!
 */

import { twgl } from "./twgl";
import webgl from "./webgl";


const textures = import.meta.glob<false, string, string>("./assets/textures/**.png", {import:'default'});

const loadedTextures = new Map<string, WebGLTexture>();

async function loadAssets() {
    const promises = [];

    for (const file in textures) {
        // just leave texture name by removing path
        const name = file.substring("./assets/textures/".length);

        console.log(`Loading texture '${name}'`);
        promises.push(textures[file]().then((v) => { console.log(`Loaded '${name}'`); return {'name': name,'value': v}}));
    }
    const loaded_textures = await Promise.all(promises);
    console.log(loaded_textures);
    for (const entry of loaded_textures) {
        let texture = twgl.createTexture(webgl.gl, {'src': entry.value});
        loadedTextures.set(entry.name, texture);
    }
    console.log(loadedTextures);
}

const defaultTexture = (() => {
    const gl = webgl.gl;

    const texture = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, texture);

    const colorData = new Uint8Array([
        255, 0, 0, 255, 0, 0, 255, 255,
        0, 255, 0, 255, 0, 0, 0, 255
    ]);
    gl.texImage2D(
        gl.TEXTURE_2D,
        0, // level 0
        gl.RGBA, // interal format
        2, // width
        2, // height
        0, // border, msut be zero
        gl.RGBA, // the type of the data
        gl.UNSIGNED_BYTE, // the type of the data representation
        colorData
    );
    gl.generateMipmap(gl.TEXTURE_2D);

    return texture;
})();

function getTexture(texture: string) {
    return loadedTextures.get(texture) ?? defaultTexture;
}

export default {loadAssets, getTexture}