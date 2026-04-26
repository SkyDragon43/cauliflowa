/**
 * Loads all assets!
 */

import potpack from "potpack";
import missingSrc from "./assets/missing.png";
import { twgl } from "./twgl";
import webgl from "./webgl";

const missingTexture = await (async () => {
    const image = new Image();
    image.src = missingSrc
    return await image.decode().then(() => image);
})();

const textures = import.meta.glob<true, string, string>("./assets/textures/**.png", {import:'default', eager: true});

const atlases = new Map<string, Atlas>();

export class AtlasTexture {
    readonly x: number;
    readonly y: number;
    readonly width: number;
    readonly height: number;

    constructor(x: number, y: number, width: number, height: number) {
        this.x = x;
        this.y = y;
        this.width = width;
        this.height = height;
    }
}
function nextPowerOfTwo(n: number) {
    if (n <= 1) return 1;
    return Math.pow(2, Math.ceil(Math.log2(n)));
}
class Atlas {
    readonly atlas: WebGLTexture;
    readonly textures: Map<string, AtlasTexture>;
    readonly missing: AtlasTexture;
    readonly width: number;
    readonly height: number;

    constructor(...namedImages: {name: string, image: HTMLImageElement}[]) {
        const images = namedImages.map(e => e.image);
        images.push(missingTexture);
        const boxes = images.map((img, i) => {return {w: img.width, h: img.height, index: i, x: 0, y: 0}});
        
        
        this.textures = new Map<string, AtlasTexture>();

        const status = potpack(boxes);
        // Pack images into a sqaure atlas
        let sideLength = Math.max(nextPowerOfTwo(status.w), nextPowerOfTwo(status.h));
        // Create the canvas to put the images on & popluate map
        const canvas = document.createElement('canvas');
        canvas.width = sideLength;
        canvas.height = sideLength;
        this.width = sideLength;
        this.height = sideLength;
        const ctx = canvas.getContext('2d', {'alpha': true})!;

        ctx.clearRect(0, 0, canvas.width, canvas.height);
        ctx.imageSmoothingEnabled = false;
        
        let missing = new AtlasTexture(0, 0, canvas.width, canvas.height);

        for (const box of boxes) {
            const i = box.index;
            const img = images[i];
            const named = namedImages[i];
            ctx.drawImage(img, box.x, box.y, box.w, box.h);
            

            if (named !== undefined) {
                this.textures.set(named.name, new AtlasTexture(box.x, box.y, box.w, box.h));
            } else {
                missing = new AtlasTexture(box.x, box.y, box.w, box.h);
            }
        }
        this.missing = missing;

        //Create gl image
        const gl = webgl.gl;
        const texture = twgl.createTexture(gl, {
            'src': canvas, 
            'mag': gl.NEAREST, 
            'min': gl.NEAREST, 
            'wrapS' : gl.CLAMP_TO_EDGE, 
            'wrapT': gl.CLAMP_TO_EDGE,
        });

        this.atlas = texture;
    }

    public getTexture(texture: string): AtlasTexture {
        return this.textures.get(texture) ?? this.missing;
    }
}
const missingAtlas: Atlas = new Atlas();

async function loadAssets() {
    const entries = [];
    for (const file in textures) {
        const path = textures[file];

        // just leave texture name by removing path and file extension
        const filename = file.substring("./assets/textures/".length);
        const name = filename.substring(0, filename.length - ".png".length);
        entries.push({name, path});
    }

    const promises = Promise.all(
        entries.map(async (e) => {
            console.info(`Loading image '${e.name}'`);
            const image = new Image();
            image.src = e.path;
            await image.decode();
            return { 'name': e.name, image };
        })
    );
    const images = await promises;
    const textureAtlas = new Atlas(...images);

    atlases.set("textures", textureAtlas);
}


function getAtlas(name: string) {
    return atlases.get(name) ?? missingAtlas;
}


export default {loadAssets, getAtlas}