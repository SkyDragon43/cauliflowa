


const tileList: Tile[] = new Array();

let id: number = 0;


export class Tile {
    readonly id: number;
    readonly name: string;

    constructor(name: string, id: number) {
        this.id = id;
        this.name = name;
    }
}
function newTile(name: string) {
    const tile = new Tile(name, id);
    tileList[id] = tile;
    id++;
    return tile;
}

export default {
    tileFromId,
    air: newTile("air"),
    grass: newTile("grass"),
    plant: newTile("plant")
}
import self from "./tiles.ts";

function tileFromId(id: number) {
    return tileList[id] ?? self.air;
}

