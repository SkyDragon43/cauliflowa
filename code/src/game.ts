import { Plant } from "./garden/objects/plant";
import tiles from "./garden/tiles";
import { Layer, World } from "./garden/world";
import input, { InteractMode } from "./input";
import inventory from "./inventory/inventory";
import toolbar from "./inventory/toolbar";
import camera from "./rendering/camera";
import renderer from "./rendering/renderer";
import world_renderer from "./rendering/world_renderer";
import tooltip from "./tooltip";
import webgl from "./webgl";


export interface GameHTMLMenu extends HTMLElement {
    closed(game: GardenGame): void;
    opened(game: GardenGame): void;
}

export class GardenGame {
    static readonly FPS: number = 60;
    static readonly FRAME_MS: number = 1000 / GardenGame.FPS;
    
    previousUpdateTimestamp: number;
    
    readonly #element: HTMLDivElement;
    readonly world: World;

    readonly animationFrameCallback: {(t: number):void}

    interact_mode: InteractMode = InteractMode.NONE;




    #active_menu?: GameHTMLMenu;

    constructor(game: HTMLDivElement) {
        this.animationFrameCallback = (t) => this.frame(t);
        this.previousUpdateTimestamp = 0;

        this.#element = game;

        // Add canvas to game element
        this.#element.appendChild(webgl.canvas);
        this.#element.appendChild(toolbar.createToolboar(this));
        this.#element.appendChild(tooltip.element);

        this.world = new World(40, 20);
        
        for (let x = 0; x < 40; x++) {
            for (let y = 0; y < 20; y++) {
                this.world.setTile(Layer.BACKGROUND, x, y, tiles.grass);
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
                input.setMouseLeftDown(true);
            } else if (e.button === 2) { // right click
                input.setMouseRightDown(true);
            }
            e.preventDefault();
        }, {'passive': false});
        window.addEventListener('mouseup', (e) => {
            if (e.button === 0) { // left click
                input.setMouseLeftDown(false);
            } else if (e.button === 2) { // right click
                input.setMouseRightDown(false);
            }
            e.preventDefault();
        }, {'passive': false});

        //Move camera
        window.addEventListener('mousemove', (e) => {
            input.setMousePos(e.clientX, e.clientY);
            if (input.mouseRightDown) { // drag
                camera.targetX -= e.movementX / world_renderer.renderScale / camera.scale;
                camera.targetY -= e.movementY / world_renderer.renderScale / camera.scale;
            }
        });
        //Scale camera
        window.addEventListener('wheel', (e) => {
            if (!webgl.canvas.hovered) {
                return;
            }
            input.setMousePos(e.clientX, e.clientY);
            const targetX = input.worldX;
            const targetY = input.worldY;
            const delta = e.deltaY

            let factor = 1;
            if (delta > 0) {
                //1/sqrt(2)
                factor = 0.707106781;
            } else if (delta < 0) {
                //sqrt(2)
                factor = 1.41421356;
            }
            camera.zoom(factor, targetX, targetY);
        });
        window.addEventListener('keydown', (e) => {
            console.log(e.code);
            input.setKeyDown(e.code, true);
        });
        window.addEventListener('keyup', (e) => {
            input.setKeyDown(e.code, false);
        });
    }

    public setActiveMenu(element?: GameHTMLMenu) {
        if (this.#active_menu !== element) {
            if (this.#active_menu) {
                this.#active_menu.closed(this);
                this.#element.removeChild(this.#active_menu);
            }
            this.#active_menu = element;
            if (this.#active_menu) {
                this.#element.appendChild(this.#active_menu);
                this.#active_menu.opened(this);
            }
        }
    }

    private update() {

        if (input.mouseLeftDown && !input.mouseRightDown && webgl.canvas.hovered) {
            switch (this.interact_mode) {
                case InteractMode.NONE:
                    break;
                case InteractMode.PLANT:
                    this.world.setObject(input.tileX, input.tileY, new Plant('daffodil'));
                    this.world.setTile(Layer.OBJECTS, input.tileX, input.tileY, tiles.plant);
                    break;
                case InteractMode.WATER:
                    const obj = this.world.getObject(input.tileX, input.tileY);
                    if (obj instanceof Plant) {
                        obj.addWater(0.05);
                    }
                    break;
                case InteractMode.TRASH:
                    this.world.setObject(input.tileX, input.tileY, null);
                    this.world.setTile(Layer.OBJECTS, input.tileX, input.tileY, tiles.air);
                    break;
            }
        }
        if (input.keyPressed('KeyE')) {
            const i = inventory.getElement();
            if (this.#active_menu === i) {
                this.setActiveMenu(undefined);
            } else if (!this.#active_menu) {
                this.setActiveMenu(i);
            }
        } 

        const cameraMovement = {x: 0, y: 0}
        const moveSpeed = 0.2;
        if (input.isKeyDown('KeyW'))
            cameraMovement.y -= moveSpeed;
        if (input.isKeyDown('KeyS'))
            cameraMovement.y += moveSpeed;
        if (input.isKeyDown('KeyD'))
            cameraMovement.x += moveSpeed;
        if (input.isKeyDown('KeyA'))
            cameraMovement.x -= moveSpeed;
        const lengthSq = cameraMovement.x * cameraMovement.x + cameraMovement.y * cameraMovement.y;
        if (lengthSq > 0) {
            const length = Math.sqrt(lengthSq);
            camera.targetX += cameraMovement.x / length;
            camera.targetY += cameraMovement.y / length;
        }

        this.world.update();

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
        window.requestAnimationFrame(this.animationFrameCallback);
    }

    /**
     * Starts the main game loop.
     */
    public start() {
        window.requestAnimationFrame(this.animationFrameCallback);
    }
}