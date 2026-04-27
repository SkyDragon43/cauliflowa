import camera from "./rendering/camera";
import world_renderer from "./rendering/world_renderer";
import webgl from "./webgl";


export type Input = {
    readonly mouseLeftDown: boolean;
    readonly mouseRightDown: boolean;
    readonly mouseX: number;
    readonly mouseY: number;
    readonly worldX: number;
    readonly worldY: number;
    isKeyDown(key: string): boolean;
}
export interface CurrentInput extends Input {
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
    }
}
function updatePrevious() {
    previous.mouseLeftDown = input.mouseLeftDown;
    previous.mouseRightDown = input.mouseRightDown;
    previous.mouseX = input.mouseX;
    previous.mouseY = input.mouseY;
    previous.worldX = input.worldX;
    previous.worldY = input.worldY;

    previous.keys.clear();
    for (const [key, value] of input.keys) previous.keys.set(key, value);
}

function setMousePos(x: number, y: number) {
    input.mouseX = x;
    input.mouseY = y;

    input.worldX = Math.floor((input.mouseX - webgl.canvas.width / 2 + world_renderer.renderScale * camera.x) / world_renderer.renderScale / 2);
    input.worldY = Math.floor((input.mouseY - webgl.canvas.height / 2 + world_renderer.renderScale * camera.y) / world_renderer.renderScale / 2);
}

export const prevInput = previous as Input;
export default input as CurrentInput;