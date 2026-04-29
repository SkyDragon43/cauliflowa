


const tileList: Tile[] = new Array();

let id: number = 0;


export const TileObjectType = {
    PLANT: 'plant',
    NONE: 'none'
} as const
export type TileObjectType = typeof TileObjectType[keyof typeof TileObjectType];

export type TileObject = {
    x: number,
    y: number,
    readonly type: TileObjectType,
    update(world: World): void,
}

export class Tile {
    readonly id: number;
    readonly name: string;
    
    readonly invisible: boolean;

    constructor(name: string, id: number, invisible: boolean = false) {
        this.id = id;
        this.name = name;
        this.invisible = invisible;
    }
}
function newTile(name: string, invisible: boolean = false) {
    const tile = new Tile(name, id, invisible);
    tileList[id] = tile;
    id++;
    return tile;
}

export default {
    tileFromId,
    air: newTile("air", true),
    grass: newTile("grass"),
    plant: newTile("plant", true)
} as const
import self from "./tiles.ts";
import type { World } from "./world.ts";

function tileFromId(id: number) {
    return tileList[id] ?? self.air;
}

