import tiles, { Tile, type TileObject } from './tiles';

/**
 * Represents a layer in which a tile could be placed.
 */
export const Layer = {
  BACKGROUND: 0,
  GROUND: 1,
  OBJECTS: 2,
  FOREGROUND: 3,
} as const;
export type Layer = (typeof Layer)[keyof typeof Layer];
export const LAYER_COUNT = Object.keys(Layer).length;

/**
 * A world of a fixed size. It can contans tiles and tile objects.
 */
export class World {
  readonly width;
  readonly height;

  readonly tiles: number[];
  readonly objects: (TileObject | null)[];

  /**
   * Whether or not this world was changed.
   */
  dirty: boolean;

  /**
   * Creates a world with the specified size
   * @param width
   * @param height
   */
  constructor(width: number, height: number) {
    this.width = width;
    this.height = height;

    this.tiles = new Array(LAYER_COUNT * width * height);
    this.objects = new Array(width * height).fill(null);

    this.dirty = true;
  }

  /**
   * Updates this world. This currently only updates all tile objects in this world.
   */
  public update() {
    for (let x = 0; x < this.width; x++) {
      for (let y = 0; y < this.height; y++) {
        const obj = this.objects[y * this.width + x];
        if (!obj) {
          continue;
        }
        if (obj.x !== x || obj.y !== y) {
          this.objects[y * this.width + x] = null;
          continue;
        }
        obj.update(this);
      }
    }
  }

  /**
   * Gets a tile object at a location.
   * @param x
   * @param y
   * @returns The tile object or null
   */
  public getObject(x: number, y: number) {
    if (x < 0 || x >= this.width || y < 0 || y >= this.height) {
      return null;
    }
    return this.objects[y * this.width + x] ?? null;
  }
  /**
   * Sets or removes a tile object at a location.
   * @param x
   * @param y
   * @param obj When null, it will remove the tile object at the location.
   * @returns
   */
  public setObject(x: number, y: number, obj: TileObject | null) {
    if (
      x < 0 ||
      x >= this.width ||
      y < 0 ||
      y >= this.height ||
      !Number.isInteger(x) ||
      !Number.isInteger(y)
    ) {
      return false;
    }
    this.objects[y * this.width + x] = obj;
    if (obj) {
      obj.x = x;
      obj.y = y;
    }
    this.dirty = true;
    return true;
  }
  public getTile(layer: Layer, x: number, y: number) {
    if (
      x < 0 ||
      x >= this.width ||
      y < 0 ||
      y >= this.height ||
      layer < 0 ||
      layer >= LAYER_COUNT
    ) {
      return tiles.air;
    }
    return tiles.tileFromId(
      this.tiles[layer * this.width * this.height + y * this.width + x],
    );
  }
  public setTile(layer: Layer, x: number, y: number, tile: Tile) {
    if (
      x < 0 ||
      x >= this.width ||
      y < 0 ||
      y >= this.height ||
      layer < 0 ||
      layer >= LAYER_COUNT
    ) {
      return false;
    }
    this.tiles[layer * this.width * this.height + y * this.width + x] = tile.id;
    this.dirty = true;
    return true;
  }
}

export default { LAYER_COUNT, Layer };
