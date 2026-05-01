/**
 * Loads all assets!
 */

import potpack from 'potpack';
import missingSrc from './assets/missing.png';
import { MathUtil } from './math_util';
import { gl, twgl } from './webgl';

// A fallback texture to be used if a texture can not be found.
const missingTexture = await (async () => {
  const image = new Image();
  image.src = missingSrc;
  return await image.decode().then(() => image);
})();

/**
 * TextreMeta is defined by a `.json` file with the same name of the image it is attached to in the same directory. This can be used to have one texture hold multiple subtextures in a grid. (as with used with plants rn)
 */
type TextureMeta = {
  /**
   * Determines the size of the texture in pixels. This changes
   * the size of texture that is rendered in the world. One example
   * that uses this is the house image.
   */
  size?: [number, number];
  /**
   * Determines an offset. This is used to draw the texture at an offset
   * in the world renderer. This is also used by the house image.
   */
  offset?: [number, number];
  /**
   * Defines a grid of subtextures for a image. This is used to pack multiple
   * images into one image. Currently, this is used to pack each plant growth
   * stage in one image.
   */
  grid?: [number, number];
};

/**
 * Returns if any arbitrary object is a texture meta
 * @param obj The object to test
 * @returns Whether or not the obj is a {@link TextureMeta}
 */
function isTextureMeta(obj: unknown): obj is TextureMeta {
  if (!obj) return false;
  if (typeof obj !== 'object') return false;

  const validIntegerCoords: { (coords: unknown): boolean } = (
    coords: unknown,
  ) =>
    Array.isArray(coords) &&
    coords.length === 2 &&
    Number.isInteger(coords[0]) &&
    Number.isInteger(coords[1]);

  const validDimensions =
    !('size' in obj) || ('size' in obj && validIntegerCoords(obj.size));

  const validGrid =
    !('grid' in obj) || ('grid' in obj && validIntegerCoords(obj.grid));

  const validOffset =
    !('offset' in obj) || ('offset' in obj && validIntegerCoords(obj.offset));

  return validDimensions && validGrid && validOffset;
}

/**
 * A webgl texture with an attached width and height.
 * Useful for calculating pixel sizes
 */
interface MeasuredWebGLTexture extends WebGLTexture {
  readonly width: number;
  readonly height: number;
}
/**
 * Adds a width and height to a webgl texture.
 * @param texture The texture
 * @param width
 * @param height
 * @returns The texture as a {@link MeasuredWebGLTexture} with the specified width and height
 */
function withDimensions(
  texture: WebGLTexture,
  width: number,
  height: number,
): MeasuredWebGLTexture {
  (texture as { width: number }).width = width;
  (texture as { height: number }).height = height;
  return texture as MeasuredWebGLTexture;
}
/**
 * A sub texture defines a region in an overall texture. The coordinates in this are already normallized.
 */
export type SubTexture = {
  readonly x: number;
  readonly y: number;
  readonly width: number;
  readonly height: number;

  readonly texture: MeasuredWebGLTexture;
};
/**
 * Represents a region of an atlas with potentially attached texture meta. Can also
 * have multiple child subtextures.
 */
export class TextureRegion implements SubTexture {
  readonly x: number;
  readonly y: number;
  readonly width: number;
  readonly height: number;

  readonly meta?: TextureMeta;
  readonly subtextures: readonly SubTexture[];

  readonly texture: MeasuredWebGLTexture;

  constructor(
    atlas: Atlas,
    x: number,
    y: number,
    width: number,
    height: number,
    meta?: TextureMeta,
  ) {
    this.texture = atlas.atlas;
    this.x = x / atlas.width;
    this.y = y / atlas.height;
    this.width = width / atlas.width;
    this.height = height / atlas.height;
    this.meta = meta;

    // Create sub textures based on grid meta.
    const grid = (this.meta && this.meta.grid) ?? [1, 1];
    const subtextures = [];
    const dX = width / grid[0];
    const dY = height / grid[1];
    if (!Number.isInteger(dX) || !Number.isInteger(dY)) {
      throw new Error('Texture cannot be cleanly divided into a grid.');
    }

    for (let y = 0; y < grid[1]; y++) {
      for (let x = 0; x < grid[0]; x++) {
        subtextures.push({
          x: this.x + (x * dX) / atlas.width,
          y: this.y + (y * dY) / atlas.height,
          width: dX / atlas.width,
          height: dY / atlas.height,
          texture: atlas.atlas,
        });
      }
    }
    this.subtextures = subtextures;
  }
}
/**
 * Represents a texture atlas with a fallback texture
 */
export type Atlas = {
  readonly atlas: MeasuredWebGLTexture;
  readonly textures: Map<string, TextureRegion>;
  readonly fallback: TextureRegion;
  readonly width: number;
  readonly height: number;

  /**
   * Gets a texture specified by its name. If no texture could be found, returns the fallback texture.
   * @param texture The texture name
   * @returns An {@link TextureRegion} representing the texture or the fallback/missing texture
   */
  getTexture(texture: string): TextureRegion;
};

/**
 * Creates an atlas from labeled html images
 * @param namedImages
 * @returns
 */
function createAtlas(
  ...namedImages: {
    name: string;
    image: HTMLImageElement;
    meta: TextureMeta | undefined;
  }[]
): Atlas {
  // Add a the fallback missing texture
  namedImages = [
    ...namedImages,
    { name: '__missing__', image: missingTexture, meta: undefined },
  ];
  const boxes = namedImages.map((img) => {
    return {
      w: img.image.width,
      h: img.image.height,
      entry: img,
      x: 0,
      y: 0,
    };
  });

  // Pack images into an atlas
  const status = potpack(boxes);

  const width = MathUtil.nextPowerOf2(status.w);
  const height = MathUtil.nextPowerOf2(status.h);

  // Create the canvas to draw the atlas
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;

  const ctx = canvas.getContext('2d', { alpha: true })!;

  ctx.clearRect(0, 0, canvas.width, canvas.height);
  ctx.imageSmoothingEnabled = false;

  for (const box of boxes) {
    ctx.drawImage(box.entry.image, box.x, box.y, box.w, box.h);
  }

  //Create gl image using the canvas as the source
  const texture = twgl.createTexture(gl, {
    src: canvas,
    mag: gl.NEAREST,
    min: gl.NEAREST,
    wrapS: gl.CLAMP_TO_EDGE,
    wrapT: gl.CLAMP_TO_EDGE,
  });
  const measuredTexture = withDimensions(texture, width, height);

  // Create atlas
  const atlas = {
    atlas: measuredTexture,
    textures: new Map<string, TextureRegion>(),
    fallback: undefined as unknown as TextureRegion,
    width,
    height,
    getTexture: (texture: string) => {
      return atlas.textures.get(texture) ?? atlas.fallback;
    },
  };
  // Populate atlas
  for (const box of boxes) {
    const texture = new TextureRegion(
      atlas,
      box.x,
      box.y,
      box.w,
      box.h,
      box.entry.meta,
    );
    if ('__missing__' === box.entry.name) {
      atlas.fallback = texture;
    } else {
      atlas.textures.set(box.entry.name, texture);
    }
  }
  return atlas;
}

// Fallback atlas that just contains a missing texture
const fallbackAtlas: Atlas = createAtlas();

// Atlas types
export const AtlasType = {
  TILES: 'tiles',
} as const;
export type AtlasType = (typeof AtlasType)[keyof typeof AtlasType];

type AtlasList = { [s in AtlasType]: Atlas | undefined };
const atlases: AtlasList = {} as AtlasList;

// Map each atlas type to its files
const atlasPaths: {
  [type in AtlasType]: {
    readonly path: string;
    readonly extension: string;
    readonly entries: Record<string, string>;
  };
} = {
  [AtlasType.TILES]: {
    path: './assets/textures/tiles/',
    extension: '.png',
    entries: import.meta.glob<true, string, string>(
      './assets/textures/tiles/**/*.png',
      { import: 'default', eager: true },
    ),
  },
};

// load all texture metas
const textureMetas = import.meta.glob<true, string, string>(
  './assets/textures/**/*.json',
  { import: 'default', eager: true },
);

/**
 * Loads creates an atlas from files. Each image's name in the resulting atlas is the name of the source file with the prefix and extension removed.
 * @param prefix
 * @param extension
 * @param paths
 * @returns An {@link Atlas}
 */
async function loadAtlas(
  prefix: string,
  extension: string,
  paths: Record<string, string>,
) {
  const entries: {
    name: string;
    path: string;
    meta: TextureMeta | undefined;
  }[] = [];
  for (const file in paths) {
    const path = paths[file];
    if (!file.startsWith(prefix) || !file.endsWith(extension)) {
      console.log(
        `Asset path '${file}' does not match the extension '${extension}' or path ${prefix}`,
      );
      continue;
    }

    // just leave texture name by removing path and file extension
    const withoutExtension = file.substring(0, file.length - extension.length);
    const metaFile = withoutExtension + '.json';

    const metaEntry = textureMetas[metaFile];
    const meta = isTextureMeta(metaEntry) ? metaEntry : undefined;

    const name = withoutExtension.substring(prefix.length);
    entries.push({ name, path, meta });
  }

  const promises = Promise.all(
    entries.map(async (e) => {
      //console.info(`Loading image '${e.name}'`);
      const image = new Image();
      image.src = e.path;
      await image.decode();
      return { name: e.name, image, meta: e.meta };
    }),
  );

  const images = await promises;
  const textureAtlas = createAtlas(...images);

  return textureAtlas;
}

/**
 * Loads assets. This creates all the texture atlases
 */
async function loadAssets() {
  console.log('Loading assets...');
  for (const atlasDesc of Object.entries(atlasPaths)) {
    const type = atlasDesc[0] as AtlasType;
    const desc = atlasDesc[1];

    atlases[type] = await loadAtlas(desc.path, desc.extension, desc.entries);
  }
  console.log(`Texture atlases loaded!`);
}

/**
 * Gets an atlas corresponding to an atlas type
 * @param type The {@link AtlasType}
 * @returns An {@link Atlas}
 */
function getAtlas(type: AtlasType) {
  return atlases[type] ?? fallbackAtlas;
}

export default { loadAssets, getAtlas };
