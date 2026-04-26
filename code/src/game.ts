import tiles from "./garden/tiles";
import { World } from "./garden/world";
import renderer from "./rendering/renderer";
import webgl from "./webgl";

export class GardenGame {
    static readonly FPS: number = 60;
    static readonly FRAME_MS: number = 1000 / GardenGame.FPS;
    
    previousUpdateTimestamp: number;
    
    readonly #element: HTMLDivElement;


    readonly world: World;

    constructor(game: HTMLDivElement) {

        this.previousUpdateTimestamp = 0;

        this.#element = game;

        // Add canvas to game element
        this.#element.appendChild(webgl.canvas);

        this.world = new World(40, 20);
        
        for (let x = 0; x < 40; x++) {
            for (let y = 0; y < 20; y++) {
                if (Math.random() < 0.5) {
                    this.world.setTile(x, y, tiles.grass);
                }
            }
        }
    }


    private update() {

    }
    private draw() {        
        renderer.renderGame(this);  
    }

    

    private frame(timestampMilis: number) {
        let delta = timestampMilis - this.previousUpdateTimestamp;
        if (delta > GardenGame.FRAME_MS) {

            this.update();
            
            // synchronize timestamps
            this.previousUpdateTimestamp = timestampMilis - (delta % GardenGame.FRAME_MS);
        }

        this.draw();

        // schedule next frame
        window.requestAnimationFrame((t) => this.frame(t));
    }

    /**
     * Starts the main game loop.
     */
    public start() {
        window.requestAnimationFrame((t) => this.frame(t));
    }
}