import type { TileObject } from "../tiles";
import tiles from "../tiles";
import { Layer, type World } from "../world";



export class Plant implements TileObject {
    x: number;
    y: number;

    constructor() {
        this.x = 0;
        this.y = 0;
    }
    
    update(world: World): void {
        world.setTile(Layer.OBJECTS, this.x, this.y, tiles.plant);
    }
}