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
                this.world.setTile(this.world.background, x, y, tiles.grass);
            }
        }

        
        document.addEventListener('touchmove', function (event) {
             { event.preventDefault(); }
        }, { passive: false });
        window.addEventListener('contextmenu', (e) => {
            // Prevent rightclick menu
            e.preventDefault();
        }, {passive: false});
        window.addEventListener('mousedown', (e) => {
            if (e.button === 0) { // left click
                input.setMouseDown(true);
            }
            e.preventDefault();
        }, {'passive': false});
        window.addEventListener('mouseup', (e) => {
            if (e.button === 0) { // left click
                input.setMouseDown(false);
            }
            e.preventDefault();
        }, {'passive': false});
        window.addEventListener('mousemove', (e) => {
            input.setMousePos(e.clientX, e.clientY);
            if (input.mouseDown) { // drag
                camera.targetX -= e.movementX / world_renderer.renderScale;
                camera.targetY -= e.movementY / world_renderer.renderScale;
            }
        });
    }


    private update() {

        if (input.pressedMouse()) {
            this.world.setTile(this.world.objects, input.worldX, input.worldY, tiles.plant);
        }

        // Update the previous input at the end of the update loop.
        input.updatePrevious();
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