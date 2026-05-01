/**
 * Helper module for drawing with webgl.
 */

/**
 * Twgl is a javascript library that helps simplify WebGL calls.
 * It can be accessed here: https://twgljs.org/
 */
export * as twgl from 'twgl.js';
import * as twgl from 'twgl.js';

/**
 * Canvas type to store whether or not the cursor is over it.
 * This is useful in determining if the mouse should zoom or now
 */
interface WebGLCanvas extends HTMLCanvasElement {
  readonly hovered: boolean;
}

// Initialize main canvas to draw on
const canvas: WebGLCanvas = (function (): WebGLCanvas {
  const canvas: WebGLCanvas = document.createElement('canvas') as WebGLCanvas;
  //set id of canvas
  canvas.id = 'canvas';

  //Set initial size of canvas to whole window
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;

  //Resize canvas when window resizes
  addEventListener('resize', () => {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
  });

  const mutableCanvas = canvas as { hovered: boolean };
  mutableCanvas.hovered = false;
  canvas.addEventListener('mouseenter', () => {
    mutableCanvas.hovered = true;
  });
  canvas.addEventListener('mouseleave', () => {
    mutableCanvas.hovered = false;
  });

  return canvas as WebGLCanvas;
})();

// Get the webgl context of the canvas to use to draw to it.
export const gl: WebGL2RenderingContext = canvas.getContext('webgl2', {
  antialias: false, // Prevents antialiasing/smoothing of pixels. This makes pixels look better
  alpha: false, // Prevents the canvas from being see-thorugh, could turn back on eventually.
})!;

// Collect vertex shaders from asssets
const vertexShaders = import.meta.glob<true, string, { default: string }>(
  './assets/shaders/*.vsh',
  { query: '?raw', eager: true },
);
// Collect fragment shaders from assets
const fragmentShaders = import.meta.glob<true, string, { default: string }>(
  './assets/shaders/*.fsh',
  { query: '?raw', eager: true },
);
// Cache/store shader programs that are already loaded.
const shaderCache = new Map<string, twgl.ProgramInfo>();

const RenderType = {
  POS_COLOR_TEXTURE: 'pos_color_texture',
} as const;
/**
 * A render type is a shader program that can be used to draw to the canvas. Each render type is defined by a vertex shader (.vsh) and fragment shader (.fsh) in the `./assets/shaders` folder. This format was based on how minecraft organizes its shaders.
 */
export type RenderType = (typeof RenderType)[keyof typeof RenderType];

/**
 * Gets the shader program associated with the specified render type.
 * @param name The name of the render type.
 * @returns A shader program created with twgl.
 */
function getShader(name: RenderType) {
  if (name in shaderCache) {
    return shaderCache.get(name)!;
  }

  // create a program if it doesnt already exist and cache it!
  const vertex = vertexShaders[`./assets/shaders/${name}.vsh`];
  const fragment = fragmentShaders[`./assets/shaders/${name}.fsh`];

  const program = twgl.createProgramInfo(gl, [
    vertex.default,
    fragment.default,
  ]);
  shaderCache.set(name, program);
  return program;
}

/**
 * Helper function to set data of a dynamic buffer. This binds the buffer to gl.ARRAY_BUFFER.
 * @param buffer The buffer to resize, with a capacity field.
 * @param bufferData The new data to set
 */
function dynamicBufferData(
  buffer: { buffer: WebGLBuffer; byteCapacity: number },
  bufferData: ArrayBufferView<ArrayBufferLike> | SharedArrayBuffer,
) {
  gl.bindBuffer(gl.ARRAY_BUFFER, buffer.buffer);
  if (buffer.byteCapacity < bufferData.byteLength) {
    //Resize buffer
    gl.bufferData(gl.ARRAY_BUFFER, bufferData, gl.DYNAMIC_DRAW);
    buffer.byteCapacity = bufferData.byteLength;
  } else {
    gl.bufferSubData(gl.ARRAY_BUFFER, 0, bufferData);
  }
}

export default { getShader, dynamicBufferData, gl, canvas };
