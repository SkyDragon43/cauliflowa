import tiles, { Tile } from "./tiles";

export class World {

    readonly width;
    readonly height;

    readonly tiles: number[];
    
    constructor(width: number, height: number) {
        this.width = width;
        this.height = height;
        this.tiles = new Array(width * height);
    }

    

    public getTile(x: number, y: number) {
        if (x < 0 || x >= this.width || y < 0 || y >= this.height) {
            return tiles.air;
        }
        return tiles.tileFromId(y * this.width + x);
    }
    public setTile(x: number, y: number, tile: Tile) {
        if (x < 0 || x >= this.width || y < 0 || y >= this.height) {
            return false;
        }
        this.tiles[y * this.width + x] = tile.id;
        return true;
    }
}