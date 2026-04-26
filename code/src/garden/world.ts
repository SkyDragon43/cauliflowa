
export class World {

    readonly width;
    readonly height;

    readonly tiles: number[];
    
    constructor(width: number, height: number) {
        this.width = width;
        this.height = height;
        this.tiles = new Array(width * height);
    }
}