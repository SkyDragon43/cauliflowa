/**
 * Helper module for drawing sprites
 */

import { mat4, vec3 } from 'gl-matrix';
import type { SubTexture } from '../assets';
import webgl, { gl, twgl } from '../webgl';

let drawing = false;

/**
 * [x, y, z, u, v]
 */
const vertexData: readonly [number, number, number, number, number][] = [
  [0, 0, 0, 0, 0],
  [1, 0, 0, 1, 0],
  [0, 1, 0, 0, 1],
  [0, 1, 0, 0, 1],
  [1, 0, 0, 1, 0],
  [1, 1, 0, 1, 1],
];

function assertDrawing(message?: string) {
  if (!drawing) {
    throw new Error(message);
  }
}

const posColorTexShader = webgl.getShader('pos_color_texture');

const projectionMatrix = mat4.create();
const transformationMatrix = mat4.create();

export type Color =
  | { r: number; g: number; b: number; a: number }
  | [number, number, number, number];

function is4NumberArray(obj: unknown): obj is [number, number, number, number] {
  if (!obj) return false;
  if (typeof obj !== 'object') return false;
  if (!Array.isArray(obj)) return false;
  if (obj.length !== 4) return false;

  if (
    typeof obj[0] === 'number' &&
    typeof obj[1] === 'number' &&
    typeof obj[2] === 'number' &&
    typeof obj[3] === 'number'
  ) {
    return true;
  }
  return false;
}
function isColor(obj: unknown): obj is Color {
  if (!obj) return false;
  if (typeof obj !== 'object') return false;

  if ('r' in obj && 'g' in obj && 'b' in obj && 'a' in obj) {
    if (
      typeof obj.r === 'number' &&
      typeof obj.g === 'number' &&
      typeof obj.b === 'number' &&
      typeof obj.a === 'number'
    ) {
      return true;
    }
  }
  return is4NumberArray(obj);
}
function getRGBA(color: Color): {
  readonly r: number;
  readonly g: number;
  readonly b: number;
  readonly a: number;
} {
  if (is4NumberArray(color)) {
    return { r: color[0], g: color[1], b: color[2], a: color[3] };
  }

  return color as {
    readonly r: number;
    readonly g: number;
    readonly b: number;
    readonly a: number;
  };
}
export type Vector2 = { x: number; y: number } | [number, number];

function is2NumberArray(obj: unknown): obj is [number, number] {
  if (!obj) return false;
  if (typeof obj !== 'object') return false;
  if (!Array.isArray(obj)) return false;
  if (obj.length !== 2) return false;

  if (typeof obj[0] === 'number' && typeof obj[1] === 'number') {
    return true;
  }
  return false;
}
function isVector2(obj: unknown): obj is Vector2 {
  if (!obj) return false;
  if (typeof obj !== 'object') return false;

  if ('x' in obj && 'y' in obj) {
    if (typeof obj.x === 'number' && typeof obj.y === 'number') {
      return true;
    }
  }
  return is2NumberArray(obj);
}
function getXY(vec2: Vector2): { readonly x: number; readonly y: number } {
  if (is2NumberArray(vec2)) {
    return { x: vec2[0], y: vec2[1] };
  }
  return vec2 as { readonly x: number; readonly y: number };
}

function isRectangle(obj: unknown): obj is Rectangle {
  if (!obj) return false;
  if (typeof obj !== 'object') return false;
  if ('x' in obj && 'y' in obj && 'w' in obj && 'h' in obj) {
    return (
      typeof obj.x === 'number' &&
      typeof obj.y === 'number' &&
      typeof obj.w === 'number' &&
      typeof obj.h === 'number'
    );
  }
  return false;
}

export type Rectangle = {
  x: number;
  y: number;
  w: number;
  h: number;
};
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
    const vec: vec3 = vec3.create();
    for (const entry of batch) {
      const color = getRGBA(entry.color);
      const dest = entry.dest;
      const src = entry.src;

      for (const vertex of vertexData) {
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

    if (!isRectangle(dest)) {
      const xy = getXY(dest);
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
