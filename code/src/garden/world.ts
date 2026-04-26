import tiles, { Tile } from "./tiles";

export class World {

    readonly width;
    readonly height;

    readonly background: number[];
    readonly ground: number[];
    readonly objects: number[];
    
    constructor(width: number, height: number) {
        this.width = width;
        this.height = height;

        this.background = new Array(width * height);
        this.ground = new Array(width * height);
        this.objects = new Array(width * height);
    }

    

    public getTile(x: number, y: number) {
        if (x < 0 || x >= this.width || y < 0 || y >= this.height) {
            return tiles.air;
        }
        return tiles.tileFromId(this.background[y * this.width + x]);
    }
    public setTile(layer: number[], x: number, y: number, tile: Tile) {
        if (x < 0 || x >= this.width || y < 0 || y >= this.height) {
            return false;
        }
        layer[y * this.width + x] = tile.id;
        return true;
    }
}