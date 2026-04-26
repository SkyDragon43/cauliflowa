

let id: number = 0;
class Tile {

    readonly id: number;
    readonly name: string;

    constructor(name: string) {
        this.name = name;
        this.id = id++;
    }
}


export default {
    grass: new Tile("grass")
}
