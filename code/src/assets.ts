/**
 * Loads all assets!
 */

import { twgl } from "./twgl";
import webgl from "./webgl";


const textures = import.meta.glob<true, string, string>("./assets/textures/**.png", {import:'default', eager: true});

const loadedTextures = new Map<string, WebGLTexture>();

async function loadAssets() {
    const promises = [];

    for (const file in textures) {
        // just leave texture name by removing path and file extension
        const filename = file.substring("./assets/textures/".length);
        const name = filename.substring(0, filename.length - ".png".length);

        const path = textures[file];
        const texture = twgl.createTexture(webgl.gl, {'src': path});
        loadedTextures.set(name, texture);
    }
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