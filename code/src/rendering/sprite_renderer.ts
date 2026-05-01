/**
 * Helper module for drawing sprites
 */

import { mat4 } from 'gl-matrix';
import type { SubTexture } from '../assets';
import webgl, { gl, twgl } from '../webgl';
import util, { type Color, type Rectangle, type Vector2 } from './util';

let drawing = false;

function assertDrawing(message?: string) {
  if (!drawing) {
    throw new Error(message);
  }
}

const posColorTexShader = webgl.getShader('pos_color_texture');

const projectionMatrix = mat4.create();
const transformationMatrix = mat4.create();

export type DrawOptions = {
  /**
   * An optional rectangle that defines a region of the subtexture to draw. If not defined, draws the entire subtexture.
   */
  src?: Rectangle;
  /**
   * A color to draw a sprite with. This color is multiplied with the texture's color. The default is white.
   */
  color?: Color;
  /**
   * The depth to draw this sprite with. This defaults to zero.
   */
  depth?: number;

  /**
   * Transformation to apply to this sprite only.
   */
  transformation?: mat4;

  origin?: [number, number];
};
export type BatchOptions = {
  /**
   * A projection matrix to be applied to all the sprites in the batch, If unspecified, a orthogonal projection will be used.
   */
  projection?: mat4;
  /**
   * A transformation matrix that will be applied to all sprites in the batch. If this is undefined, an identity matrix will be used instead.
   */
  transformation?: mat4;
};
const defaultOptions = {
  src: { x: 0, y: 0, w: 1, h: 1 },
  color: { r: 1, g: 1, b: 1, a: 1 },
  depth: 0,
  origin: [0, 0] as [number, number],
};

type BatchedSprite = {
  dest: Rectangle;
  src: Rectangle;
  color: Color;
  depth: number;
  transformation?: mat4;
  origin: [number, number];
};

type BatchedSprites = Map<WebGLTexture, BatchedSprite[]>;
const batches: BatchedSprites = new Map<WebGLTexture, BatchedSprite[]>();

const spriteBuffer = {
  buffer: gl.createBuffer(),
  byteCapacity: 0,
};

function drawBatch() {
  const uniforms = {
    uProjectionMatrix: projectionMatrix,
    uModelViewMatrix: transformationMatrix,
  };

  const vertexPostionAttr = posColorTexShader.attribLocations['vertexPosition'];
  const vertexColorAttr = posColorTexShader.attribLocations['vertexColor'];
  const texCoordAttr = posColorTexShader.attribLocations['texCoord'];

  gl.useProgram(posColorTexShader.program);
  twgl.setUniforms(posColorTexShader, uniforms);
  for (const [texture, batch] of batches.entries()) {
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, texture);

    const bufferData = new Float32Array(batch.length * 9 * 6); // 6 vertices per sprite, 9 attributes per vertex
    let count = 0;

    for (const entry of batch) {
      const color = util.getRGBA(entry.color);
      const dest = entry.dest;
      const src = entry.src;

      for (const vertex of util.squareVertexData) {
        let x = vertex[0] * dest.w - entry.origin[0] * dest.w;
        let y = vertex[1] * dest.h - entry.origin[1] * dest.h;
        let z = vertex[2];
        if (entry.transformation) {
          const t = entry.transformation;
          // 0  4  8  12   x
          // 1  5  9  13   y
          // 2  6  10 14   z
          // 3  7  11 15   1
          const nX = x * t[0] + y * t[4] + z * t[8] + t[12];
          const nY = x * t[1] + y * t[5] + z * t[9] + t[13];
          const nZ = x * t[2] + y * t[6] + z * t[10] + t[14];
          //const nW = x * t[3] + y * t[7] + z * t[11] + t[15];
          x = nX;
          y = nY;
          z = nZ;
        }
        bufferData.set(
          [
            x + dest.x, // 0-4 X
            y + dest.y, // 8 Y
            z + entry.depth, // 12 Z
            vertex[3] * src.w + src.x, // 16 U
            vertex[4] * src.h + src.y, // 20 V
            color.r, // 24 R
            color.g, // 28 G
            color.b, // 32 B
            color.a, // 36 A
          ],
          count,
        );
        count += 9;
      }
      gl.bindBuffer(gl.ARRAY_BUFFER, spriteBuffer.buffer);
      if (spriteBuffer.byteCapacity < bufferData.byteLength) {
        //Resize buffer
        gl.bufferData(gl.ARRAY_BUFFER, bufferData, gl.DYNAMIC_DRAW);
        spriteBuffer.byteCapacity = bufferData.byteLength;
      } else {
        gl.bufferSubData(gl.ARRAY_BUFFER, 0, bufferData);
      }

      gl.enableVertexAttribArray(vertexPostionAttr);
      gl.enableVertexAttribArray(vertexColorAttr);
      gl.enableVertexAttribArray(texCoordAttr);
      gl.vertexAttribPointer(vertexPostionAttr, 3, gl.FLOAT, false, 36, 0);
      gl.vertexAttribPointer(vertexColorAttr, 4, gl.FLOAT, false, 36, 20);
      gl.vertexAttribPointer(texCoordAttr, 2, gl.FLOAT, false, 36, 12);

      gl.drawArrays(gl.TRIANGLES, 0, bufferData.length / 9);
    }
  }
}
const spriteRenderer = {
  /**
   * Draws a sub texture.
   * @param texture The target texture to draw.
   * @param dest The destination to draw the sprite. If this is a {@link Vector2}, then this will draw the sprite at this location as the same size of the sub texture.
   * @param options Options to draw this sprite with.
   */
  drawSubTexture(
    texture: SubTexture,
    dest: Rectangle | Vector2,
    options: DrawOptions = {},
  ) {
    assertDrawing();

    if (!util.isRectangle(dest)) {
      const xy = util.getXY(dest);
      dest = {
        x: xy.x,
        y: xy.y,
        w: texture.width * texture.texture.width,
        h: texture.height * texture.texture.height,
      };
    }

    const color = options.color ?? defaultOptions.color;
    const src = options.src ?? defaultOptions.src;
    const depth = options.depth ?? defaultOptions.depth;
    const origin = options.origin ?? defaultOptions.origin;

    const texWidth = texture.width * src.w;
    const texHeight = texture.height * src.h;
    const texX = texture.x + src.x * texture.width;
    const texY = texture.y + src.y * texture.height;
    const srcRectangle = {
      x: texX,
      y: texY,
      w: texWidth,
      h: texHeight,
    };

    const batch =
      batches.get(texture.texture) ??
      batches.set(texture.texture, []).get(texture.texture)!;

    batch.push({
      dest: dest,
      src: srcRectangle,
      color: color,
      depth: depth,
      transformation: options.transformation,
      origin: origin,
    });
  },

  /**
   * Begins a new sprite batch.
   * @param projection
   * @param transformation
   */
  begin(options: BatchOptions = {}) {
    if (drawing) {
      throw new Error();
    }
    drawing = true;

    if (options.projection) {
      mat4.copy(projectionMatrix, options.projection);
    } else {
      mat4.ortho(
        projectionMatrix,
        0,
        webgl.canvas.width,
        webgl.canvas.height,
        0,
        0,
        -100,
      );
    }
    if (options.transformation) {
      mat4.copy(transformationMatrix, options.transformation);
    } else {
      mat4.identity(transformationMatrix);
    }

    batches.clear();
  },
  /**
   * Ends the current sprite batch and draws sprites onto the screen.
   */
  end() {
    assertDrawing();
    drawing = false;

    drawBatch();
  },
} as const;

export default spriteRenderer;
