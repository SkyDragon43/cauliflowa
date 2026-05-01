import { mat4, vec3 } from 'gl-matrix';
import assets, { type Atlas } from '../assets';
import { Tile } from '../garden/tiles';
import { Layer, type World } from '../garden/world';
import { MathUtil, MatrixStack } from '../math_util';
import webgl, { gl, twgl } from '../webgl';
import camera from './camera';
import object_renderer from './object_renderer';
import spriteRenderer from './sprite_renderer';
import util from './util';

export const renderScale = 32;

const posColTex: twgl.ProgramInfo = webgl.getShader('pos_color_texture');

const worldImageInfo = {
  texture: gl.createTexture(),
  depth: gl.createTexture(),
  width: 0,
  height: 0,
};
const fbo = gl.createFramebuffer();

const squareBuffer = twgl.createBufferInfoFromArrays(gl, {
  vertexPosition: {
    numComponents: 3,
    data: [0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 1, 0, 1, 0, 0, 1, 1, 0],
  },
  vertexColor: {
    numComponents: 4,
    data: [
      1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1,
    ],
  },
  texCoord: { numComponents: 2, data: [0, 0, 1, 0, 0, 1, 0, 1, 1, 0, 1, 1] },
});

/**
 * The vertex buffer containing the entire world.
 */
const worldVertexBuffer = {
  buffer: gl.createBuffer(),
  byteCapacity: 0,
  vertexCount: 0,
};

/**
 * The current visible tile bounds of the world
 */
const renderBounds = {
  minTileX: 0,
  minTileY: 0,
  maxTileX: 0,
  maxTileY: 0,
  recalculateBounds() {
    this.minTileX = Math.floor(
      (-webgl.canvas.width / 2 / camera.scale + renderScale * camera.x) /
        renderScale,
    );
    this.minTileY = Math.floor(
      (-webgl.canvas.height / 2 / camera.scale + renderScale * camera.y) /
        renderScale,
    );
    this.maxTileX = Math.floor(
      (webgl.canvas.width / 2 / camera.scale + renderScale * camera.x) /
        renderScale,
    );
    this.maxTileY = Math.floor(
      (webgl.canvas.height / 2 / camera.scale + renderScale * camera.y) /
        renderScale,
    );
  },
};

function worldPosToDepth(x: number, y: number, width: number, height: number) {
  return (y * width + x) / (width * height);
}

/**
 * Adds the vertex data of a tile to an array buffer
 * @param tile
 * @param textureAtlas
 * @param x
 * @param y
 * @param depth
 * @param vertexData
 */
function addTileToBuffer(
  tile: Tile,
  textureAtlas: Atlas,
  x: number,
  y: number,
  depth: number,
  vertexData: number[],
) {
  if (!tile.invisible) {
    const tileTexture = textureAtlas.getTexture(tile.name);
    let scaleX = 1;
    let scaleY = 1;
    let offsetX = 0;
    let offsetY = 0;
    if (tileTexture.meta?.size) {
      scaleX = tileTexture.meta.size[0] / 16;
      scaleY = tileTexture.meta.size[1] / 16;
    }
    if (tileTexture.meta?.offset) {
      offsetX = (tileTexture.meta.offset[0] / 16) * renderScale;
      offsetY = (tileTexture.meta.offset[1] / 16) * renderScale;
    }
    for (const vertex of util.squareVertexData) {
      const drawX =
        vertex[0] * renderScale * scaleX + x * renderScale - offsetX;
      const drawY =
        vertex[1] * renderScale * scaleY + y * renderScale - offsetY;
      const drawZ = vertex[2] + depth;
      vertexData.push(
        drawX, // 0-4 X
        drawY, // 8 Y
        drawZ, // 12 Z
        vertex[3] * tileTexture.width + tileTexture.x, // 16 U
        vertex[4] * tileTexture.height + tileTexture.y, // 20 V
        1, // 24 R
        1, // 28 G
        1, // 32 B
        1, // 36 A
      );
    }
  }
}

/**
 * Updates the world vertex buffer. Called when tiles in the world changes
 * @param world The world to use
 */
function updateWorldVertexBuffer(world: World) {
  const vertexData: number[] = [];

  const textureAtlas = assets.getAtlas('tiles');

  const layers = Object.values(Layer);
  for (let y = 0; y < world.height; y++) {
    for (let x = 0; x < world.width; x++) {
      const depth = worldPosToDepth(x, y, world.width, world.height);
      for (const layer of layers) {
        const tile = world.getTile(layer, x, y);
        addTileToBuffer(tile, textureAtlas, x, y, depth + layer, vertexData);
      }
    }
  }
  webgl.dynamicBufferData(worldVertexBuffer, new Float32Array(vertexData));
  worldVertexBuffer.vertexCount = vertexData.length / 9;
}
function drawWorldTexture(world: World) {
  const minTileX = renderBounds.minTileX;
  const minTileY = renderBounds.minTileY;
  const maxTileX = renderBounds.maxTileX;
  const maxTileY = renderBounds.maxTileY;

  const renderWidth = MathUtil.nextPowerOf2(
    (maxTileX - minTileX + 1) * renderScale,
  );
  const renderHeight = MathUtil.nextPowerOf2(
    (maxTileY - minTileY + 1) * renderScale,
  );

  if (
    worldImageInfo.width < renderWidth ||
    worldImageInfo.height < renderHeight
  ) {
    console.log(
      `Resizing world texture to size (${renderWidth}, ${renderHeight})`,
    );
    // Texture is not big enough to draw the visible world, reallocate image
    // Resize texture
    gl.bindTexture(gl.TEXTURE_2D, worldImageInfo.texture);
    gl.texImage2D(
      gl.TEXTURE_2D,
      0,
      gl.RGBA,
      renderWidth,
      renderHeight,
      0,
      gl.RGBA,
      gl.UNSIGNED_BYTE,
      null,
    );
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST);

    // Resize depth texture
    gl.bindTexture(gl.TEXTURE_2D, worldImageInfo.depth);
    gl.texImage2D(
      gl.TEXTURE_2D,
      0,
      gl.DEPTH_COMPONENT32F,
      renderWidth,
      renderHeight,
      0,
      gl.DEPTH_COMPONENT,
      gl.FLOAT,
      null,
    );
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST);

    worldImageInfo.width = renderWidth;
    worldImageInfo.height = renderHeight;
  }

  // draw world to frame buffer
  gl.bindFramebuffer(gl.FRAMEBUFFER, fbo);

  // bind texture
  gl.bindTexture(gl.TEXTURE_2D, worldImageInfo.texture);
  gl.framebufferTexture2D(
    gl.FRAMEBUFFER,
    gl.COLOR_ATTACHMENT0,
    gl.TEXTURE_2D,
    worldImageInfo.texture,
    0,
  );
  // bind depth
  gl.bindTexture(gl.TEXTURE_2D, worldImageInfo.depth);
  gl.framebufferTexture2D(
    gl.FRAMEBUFFER,
    gl.DEPTH_ATTACHMENT,
    gl.TEXTURE_2D,
    worldImageInfo.depth,
    0,
  );

  // set viewport and prepare matrices
  const projectionMatrix = mat4.create();
  const modelViewMatrix = mat4.create();
  gl.viewport(0, 0, renderWidth, renderHeight);

  mat4.ortho(projectionMatrix, 0, renderWidth, 0, renderHeight, -100, 100);
  mat4.translate(
    modelViewMatrix,
    modelViewMatrix,
    vec3.fromValues(-minTileX * renderScale, -minTileY * renderScale, 0),
  );

  gl.enable(gl.DEPTH_TEST);
  gl.depthFunc(gl.LEQUAL);
  gl.depthMask(true);

  gl.enable(gl.BLEND);
  gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);

  // Clear texture & depth
  gl.clearColor(0, 0, 0, 0);
  gl.clearDepth(1);
  gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);

  // Set shader
  gl.useProgram(posColTex.program);
  gl.activeTexture(gl.TEXTURE0);

  // bind texture
  const tileAtlas = assets.getAtlas('tiles');
  gl.bindTexture(gl.TEXTURE_2D, tileAtlas.atlas);

  // Update world if necessary
  if (world.dirty) {
    updateWorldVertexBuffer(world);
    world.dirty = false;
  }

  twgl.setUniforms(posColTex, {
    uModelViewMatrix: modelViewMatrix,
    uProjectionMatrix: projectionMatrix,
  });

  // Bind the vertex buffer and set attributes
  gl.bindBuffer(gl.ARRAY_BUFFER, worldVertexBuffer.buffer);
  const vertexPostionAttr = posColTex.attribLocations['vertexPosition'];
  const vertexColorAttr = posColTex.attribLocations['vertexColor'];
  const texCoordAttr = posColTex.attribLocations['texCoord'];
  gl.enableVertexAttribArray(vertexPostionAttr);
  gl.enableVertexAttribArray(vertexColorAttr);
  gl.enableVertexAttribArray(texCoordAttr);
  gl.vertexAttribPointer(vertexPostionAttr, 3, gl.FLOAT, false, 36, 0);
  gl.vertexAttribPointer(vertexColorAttr, 4, gl.FLOAT, false, 36, 20);
  gl.vertexAttribPointer(texCoordAttr, 2, gl.FLOAT, false, 36, 12);

  // Draw the world!
  gl.drawArrays(gl.TRIANGLES, 0, worldVertexBuffer.vertexCount);

  // Draw objects
  const matrixStack = new MatrixStack(modelViewMatrix);
  matrixStack.scale(renderScale, renderScale, 1);
  for (const obj of world.objects) {
    if (!obj) {
      continue;
    }
    if (
      obj.x < minTileX ||
      obj.x > maxTileX ||
      obj.y < minTileY ||
      obj.y > maxTileY
    ) {
      continue;
    }
    matrixStack.push();
    const depth = worldPosToDepth(obj.x, obj.y, world.width, world.height);
    matrixStack.translate(obj.x, obj.y, depth + Layer.OBJECTS);

    object_renderer.renderObject(projectionMatrix, matrixStack, obj);

    matrixStack.pop();
  }

  gl.bindFramebuffer(gl.FRAMEBUFFER, null);
}

/**
 * Draws the world using webgl.
 * @param world The world to draw
 * @param selected Where to draw the selector tile if defined.
 */
function renderWorld(world: World, selected?: { x: number; y: number }) {
  renderBounds.recalculateBounds();

  drawWorldTexture(world);

  //set up viewport and matrices
  const projectionMatrix = mat4.create();
  const modelViewMatrix = mat4.create();
  gl.viewport(0, 0, gl.canvas.width, gl.canvas.height);
  mat4.ortho(
    projectionMatrix,
    0,
    gl.canvas.width,
    gl.canvas.height,
    0,
    -20,
    20,
  );
  const scale = camera.scale;
  // move to center
  mat4.translate(
    modelViewMatrix,
    modelViewMatrix,
    vec3.fromValues(
      Math.floor(gl.canvas.width / 2),
      Math.floor(gl.canvas.height / 2),
      0,
    ),
  );
  // scaled based on camera
  mat4.scale(
    modelViewMatrix,
    modelViewMatrix,
    vec3.fromValues(scale, scale, 1),
  );
  // translate to camera position
  mat4.translate(
    modelViewMatrix,
    modelViewMatrix,
    vec3.fromValues(
      -(camera.x - renderBounds.minTileX) * renderScale,
      -(camera.y - renderBounds.minTileY) * renderScale,
      0,
    ),
  );

  gl.useProgram(posColTex.program);
  gl.disable(gl.DEPTH_TEST);
  gl.activeTexture(gl.TEXTURE0);
  gl.bindTexture(gl.TEXTURE_2D, worldImageInfo.texture);

  const worldMatrix = mat4.create();
  mat4.scale(
    worldMatrix,
    modelViewMatrix,
    vec3.fromValues(worldImageInfo.width, worldImageInfo.height, 1),
  );

  twgl.setUniforms(posColTex, {
    uModelViewMatrix: worldMatrix,
    uProjectionMatrix: projectionMatrix,
  });
  twgl.setBuffersAndAttributes(gl, posColTex, squareBuffer);
  twgl.drawBufferInfo(gl, squareBuffer);

  // Draw selector
  if (selected !== undefined) {
    spriteRenderer.begin({
      projection: projectionMatrix,
      transformation: modelViewMatrix,
    });
    spriteRenderer.drawSubTexture(
      assets.getAtlas('tiles').getTexture('selected_tile'),
      {
        x: Math.floor((selected.x - renderBounds.minTileX) * renderScale),
        y: Math.floor((selected.y - renderBounds.minTileY) * renderScale),
        w: renderScale,
        h: renderScale,
      },
      {
        depth: 1,
      },
    );
    spriteRenderer.end();
  }
}

export default {
  renderScale,
  renderWorld,
};
