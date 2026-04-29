import { mat3, mat4, vec3, vec4 } from "gl-matrix";
import type { SubTexture } from "../assets";
import { twgl } from "../twgl";
import webgl from "../webgl";

var drawing = false;
const gl = webgl.gl;

const squareBuffer = twgl.createBufferInfoFromArrays(gl, {
    vertexPosition: [0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 1, 0, 1, 0, 0, 1, 1, 0],
    vertexColor: [1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1],
    texCoord: [0, 0, 1, 0, 0, 1, 0, 1, 1, 0, 1, 1],
})
function assertDrawing(message?: string) {
    if (!drawing) {
        throw new Error(message);
    }
}

const positionColorTextureShader = webgl.getShader('pos_color_texture_transform');

const projectionMatrix = mat4.create();
const transformationMatrix = mat4.create();

export type Rectangle = {
    x: number,
    y: number,
    w: number,
    h: number,
}
export type DrawOptions = {
    src?: Rectangle, 
    color?: vec4
}
const defaultOptions = {
    src: {x: 0, y: 0, w: 1, h: 1},
    color: vec4.fromValues(1,1,1,1)
}
const spriteRenderer = {

    drawAtlasTexture(texture: SubTexture, dest: Rectangle, options: DrawOptions = {}) {
        assertDrawing();

        const color = options.color ?? defaultOptions.color;
        const src = options.src ?? defaultOptions.src;

        const scaleX = texture.width * src.w;
        const scaleY = texture.height * src.h;
        const offsetX = texture.x + src.x * texture.width;
        const offsetY = texture.y + src.y * texture.height;
        const textureMatrix = mat3.fromValues(
            scaleX, 0,      0,
            0,      scaleY, 0,
            offsetX, offsetY, 1
        );
        
        // mat3.scale(textureMatrix, textureMatrix, vec2.fromValues(scaleX, scaleY));
        // mat3.translate(textureMatrix, textureMatrix, vec2.fromValues(texture.x / texture.atlas.width * scaleX, texture.y / texture.atlas.height * scaleY));
        const spriteMatrix = mat4.clone(transformationMatrix);
        mat4.translate(spriteMatrix, spriteMatrix, vec3.fromValues(
            dest.x,
            dest.y,
            0
        ))
        mat4.scale(spriteMatrix, spriteMatrix, vec3.fromValues(
            dest.w,
            dest.h,
            0
        ))
        const uniforms = {
            uProjectionMatrix: projectionMatrix,
            uModelViewMatrix: spriteMatrix,
            TextureMatrix: textureMatrix,
            ColorModulator: color,
        };
        gl.useProgram(positionColorTextureShader.program);
        gl.activeTexture(gl.TEXTURE0);
        gl.bindTexture(gl.TEXTURE_2D, texture.texture);
        twgl.setUniforms(positionColorTextureShader, uniforms);
        twgl.setBuffersAndAttributes(gl, positionColorTextureShader, squareBuffer);
        twgl.drawBufferInfo(gl, squareBuffer);
    },

    begin(projection?: mat4, transformation?: mat4) {
        if (!drawing) {
            drawing = true;
            if (projection) {
                mat4.copy(projectionMatrix, projection);
            }
            if (transformation) {
                mat4.copy(transformationMatrix, transformation);
            }
            
            // mat4.ortho(projectionMatrix, 0, gl.canvas.width, gl.canvas.height, 0, 20, -20);
            // mat4.identity(transformationMatrix);
            // if (transformation) {
            //     mat4.copy(transformationMatrix, transformation);
            // }
            
            // gl.viewport(0, 0, gl.canvas.width, gl.canvas.height);
        } else {
            throw new Error();
        }
    },
    end() {
        assertDrawing();
        drawing = false;
    }


} as const;

export default spriteRenderer