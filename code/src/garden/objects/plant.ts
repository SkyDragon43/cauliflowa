import type { PlantType } from "../plants";
import { TileObjectType, type TileObject } from "../tiles";
import { type World } from "../world";



export class Plant implements TileObject {
    readonly type: TileObjectType = TileObjectType.PLANT;
    readonly plantType: PlantType;

    x: number;
    y: number;

    /**
     * The amount of water this plant has.
     * Range: [0, 1]
     * 1 represents a fully watered plant, 0 represents a dried plant
     */
    water: number;
    dryTime: number;

    /**
     * The age of the plant,
     * 1 represents a fully grown plant
     */
    age: number = 0;

    constructor(plantType: PlantType) {
        this.plantType = plantType;
        this.x = 0;
        this.y = 0;
        this.water = 0;
        this.dryTime = 200;
    }
    
    
    update(world: World): void {
        if (this.age < 1 && Math.random() < 0.03 * (1+this.water * 4)) {
            this.age += 0.01;
            if (this.age > 1) {
                this.age = 1;
            }
        }
        this.dryTime ++;
    }

    addWater(amount: number) {
        this.water += amount;
        if (amount > 0) {
            this.dryTime = 0;
        }
        if (this.water > 1) {
            this.water = 1;
        } else if (this.water < 0) {
            this.water = 0
        }
    }
}