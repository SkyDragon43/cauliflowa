import tiles, { Tile, type TileObject } from "./tiles";


export const Layer ={
    BACKGROUND: 0,
    GROUND: 1,
    OBJECTS: 2,
    FOREGROUND: 3
} as const;
export type Layer = typeof Layer[keyof typeof Layer];
export const LAYER_COUNT = Object.keys(Layer).length;


export class World {

    readonly width;
    readonly height;

    readonly tiles: number[]
    readonly objects: (TileObject | null)[]

    dirty: boolean;
    
    constructor(width: number, height: number) {
        this.width = width;
        this.height = height;
        WebGL2RenderingContext.ACTIVE_ATTRIBUTES
        
        this.tiles = new Array(LAYER_COUNT * width * height);
        this.objects = new Array(width * height).fill(null);

        this.dirty = true;
    }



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

    

    public getObject(x: number, y: number) {
        if (x < 0 || x >= this.width || y < 0 || y >= this.height) {
            return null;
        }
        return this.objects[y * this.width + x] ?? null;
    }
    public setObject(x: number, y: number, obj: TileObject | null) {
        if (x < 0 || x >= this.width || y < 0 || y >= this.height || !Number.isInteger(x) || !Number.isInteger(y)) {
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
        if (x < 0 || x >= this.width || y < 0 || y >= this.height || layer < 0 || layer >= LAYER_COUNT) {
            return tiles.air;
        }
        return tiles.tileFromId(this.tiles[layer * this.width * this.height + y * this.width + x]);
    }
    public setTile(layer: Layer, x: number, y: number, tile: Tile) {
        if (x < 0 || x >= this.width || y < 0 || y >= this.height || layer < 0 || layer >= LAYER_COUNT) {
            return false;
        }
        this.tiles[layer * this.width * this.height + y * this.width + x] = tile.id;
        this.dirty = true;
        return true;
    }
}

export default {LAYER_COUNT, Layer}