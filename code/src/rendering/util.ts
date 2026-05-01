/**
 * This module contains stuff used for rendering
 *
 */

/**
 * Vertex data for a sqaure containing coordinates the uv.
 * [x, y, z, u, v]
 */
const squareVertexData: readonly [number, number, number, number, number][] = [
  [0, 0, 0, 0, 0],
  [1, 0, 0, 1, 0],
  [0, 1, 0, 0, 1],
  [0, 1, 0, 0, 1],
  [1, 0, 0, 1, 0],
  [1, 1, 0, 1, 1],
];

export default {
  squareVertexData,
  isColor,
  getRGBA,
  getXY,
  isRectangle,
  isVector2,
};

export type Color =
  | { r: number; g: number; b: number; a: number }
  | [number, number, number, number];
export type Rectangle = {
  x: number;
  y: number;
  w: number;
  h: number;
};
export type Vector2 = { x: number; y: number } | [number, number];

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
