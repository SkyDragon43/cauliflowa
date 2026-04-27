import tiles from "./garden/tiles";
import { World } from "./garden/world";
import input from "./input";
import camera from "./rendering/camera";
import renderer from "./rendering/renderer";
import world_renderer from "./rendering/world_renderer";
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
                    this.world.setTile(this.world.background, x, y, tiles.grass);
                }
                if (Math.random() < 0.3) {
                    this.world.setTile(this.world.objects, x, y, tiles.plant);
                }
            }
        }

        
        document.addEventListener('touchmove', function (event) {
             { event.preventDefault(); }
        }, { passive: false });
        window.addEventListener('mousedown', (e) => {
            input.mouseDown = true;
        });
        window.addEventListener('mouseup', (e) => {
            input.mouseDown = false;
        });
        window.addEventListener('mousemove', (e) => {
            input.mouseX = e.clientX;
            input.mouseY = e.clientY;
            if (input.mouseDown) { // drag
                camera.targetX -= e.movementX / world_renderer.renderScale;
                camera.targetY -= e.movementY / world_renderer.renderScale;
            }
        });
    }


    private update() {
        input.updateWorldPos();
    }
    private draw() {       
        camera.updateCamera();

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