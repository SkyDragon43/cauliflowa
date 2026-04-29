import camera from "./rendering/camera";
import world_renderer from "./rendering/world_renderer";
import webgl from "./webgl";


export const InteractMode = {
    NONE: 'none',
    PLANT: 'plant',
    WATER: 'water',
    TRASH: 'trash',
} as const
export type InteractMode = typeof InteractMode[keyof typeof InteractMode];


export type Input = {
    readonly mouseLeftDown: boolean;
    readonly mouseRightDown: boolean;
    readonly mouseX: number;
    readonly mouseY: number;
    readonly tileX: number;
    readonly tileY: number;
    readonly worldX: number;
    readonly worldY: number;
    isKeyDown(key: string): boolean;
}
export interface CurrentInput extends Input {
    keyPressed(key: string): boolean;
    setMousePos(x: number, y: number): void;
    setMouseLeftDown(down: boolean): void;
    setMouseRightDown(down: boolean): void;
    setKeyDown(key: string, down: boolean): void;
    updatePrevious(): void;
    pressedMouseLeft(): boolean;
    pressedMouseRight(): boolean;
}

const previous = {
    mouseLeftDown: false,
    mouseRightDown: false,
    keys: new Map<string, boolean>(),
    mouseX: 0,
    mouseY: 0,
    tileX: 0,
    tileY: 0,
    worldX: 0,
    worldY: 0,
    isKeyDown(key: string) {
        return this.keys.get(key) ?? false;
    }
}
const input = {
    mouseLeftDown: false,
    mouseRightDown: false,
    keys: new Map<string, boolean>(),
    mouseX: 0,
    mouseY: 0,
    tileX: 0,
    tileY: 0,
    worldX: 0,
    worldY: 0,
    isKeyDown(key: string) {
        return this.keys.get(key) ?? false;
    },
    setKeyDown(key: string, down: boolean) {
        this.keys.set(key, down);
    },

    setMousePos,
    setMouseLeftDown(down: boolean) {
        this.mouseLeftDown = down;
    },
    setMouseRightDown(down: boolean) {
        this.mouseRightDown = down;
    },
    updatePrevious,

    pressedMouseLeft() {
        return this.mouseLeftDown && ! previous.mouseLeftDown;
    },
    pressedMouseRight() {
        return this.mouseRightDown && ! previous.mouseRightDown;
    },
    keyPressed(key: string) {
        return this.isKeyDown(key) && ! previous.isKeyDown(key);
    }
}
function updatePrevious() {
    previous.mouseLeftDown = input.mouseLeftDown;
    previous.mouseRightDown = input.mouseRightDown;
    previous.mouseX = input.mouseX;
    previous.mouseY = input.mouseY;
    previous.worldX = input.worldX;
    previous.worldY = input.worldY;
    previous.tileX = input.tileX;
    previous.tileY = input.tileY;

    previous.keys.clear();
    for (const [key, value] of input.keys) previous.keys.set(key, value);
}

function setMousePos(x: number, y: number) {
    input.mouseX = x;
    input.mouseY = y;

    input.worldX = ((input.mouseX - webgl.canvas.width / 2)/camera.scale + world_renderer.renderScale * camera.x) / world_renderer.renderScale;
    input.worldY = ((input.mouseY - webgl.canvas.height / 2)/camera.scale + world_renderer.renderScale * camera.y) / world_renderer.renderScale;
    input.tileX = Math.floor(input.worldX);
    input.tileY = Math.floor(input.worldY);
}

export const prevInput = previous as Input;
export default input as CurrentInput;