import { type mat4 } from "gl-matrix";
import assets from "../../assets";
import type { Plant } from "../../garden/objects/plant";
import type { MatrixStack } from "../../math_util";
import { twgl } from "../../twgl";
import webgl from "../../webgl";
import spriteRenderer from "../sprite_renderer";

const gl = webgl.gl;
const buffer = twgl.createBufferInfoFromArrays(gl, {
    vertexPosition: [0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 1, 0, 1, 0, 0, 1, 1, 0],
    vertexColor: [1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1]
})
const positionColorShader = webgl.getShader('pos_color');

function mulberry32(a: number) {
    return function() {
      var t = a += 0x6D2B79F5;
      t = Math.imul(t ^ t >>> 15, t | 1);
      t ^= t + Math.imul(t ^ t >>> 7, t | 61);
      return ((t ^ t >>> 14) >>> 0) / 4294967296;
    }
}

export function renderPlant(projection: mat4, matrixStrack: MatrixStack, obj: Plant) {

    //gl.useProgram(positionColorShader.program);
    const rng = mulberry32(obj.x * 37 + obj.y * 653);
    const color = obj.water;

    matrixStrack.translate(
        Math.floor(((rng() - 0.5) * 0.5) * 16) / 16,
        Math.floor(((rng() - 0.5) * 0.5 - 0.5) * 16) / 16,
        0);
    spriteRenderer.begin(projection, matrixStrack.getMatrix());

    
    
    const atlas = assets.getAtlas('tiles');
    const plantTexture = atlas.getTexture(`plants/${obj.plantType}`);
    const phase = Math.floor(obj.age * (plantTexture.meta!.grid![1] - 1));
    spriteRenderer.drawAtlasTexture(plantTexture.subtextures[phase], {
        x: 0, y:0, w:1, h:1
    });

   

    if (obj.dryTime < 80) {
        const water_bar = atlas.getTexture('water_bar');
        spriteRenderer.drawAtlasTexture(water_bar.subtextures[0], {
            x: 0, y:0, w:1, h:1
        });

        spriteRenderer.drawAtlasTexture(water_bar.subtextures[1], {
            x: 0, y:0, w:obj.water, h:1
        }, {
            'src': {x: 0, y: 0, w: obj.water, h: 1}
        });
    }
    
   
    spriteRenderer.end();
}
