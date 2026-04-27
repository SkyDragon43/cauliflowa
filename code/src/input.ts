import camera from "./rendering/camera";
import world_renderer from "./rendering/world_renderer";


export type Input = {
    readonly mouseDown: boolean;
    readonly mouseX: number;
    readonly mouseY: number;
    readonly worldX: number;
    readonly worldY: number;
}
export interface CurrentInput extends Input {
    setMousePos(x: number, y: number): void;
    setMouseDown(down: boolean): void;
    updatePrevious(): void;
    pressedMouse(): boolean;
}

const previous = {
    mouseDown: false,
    mouseX: 0,
    mouseY: 0,
    worldX: 0,
    worldY: 0,
}
const input = {
    mouseDown: false,
    mouseX: 0,
    mouseY: 0,
    worldX: 0,
    worldY: 0,
    setMousePos,
    setMouseDown,
    updatePrevious,

    pressedMouse() {
        return this.mouseDown && ! previous.mouseDown;
    }
}
function updatePrevious() {
    Object.assign(previous, input);
}

function setMousePos(x: number, y: number) {
    input.mouseX = x;
    input.mouseY = y;

    input.worldX = Math.floor((input.mouseX + world_renderer.renderScale * camera.x) / world_renderer.renderScale / 2);
    input.worldY = Math.floor((input.mouseY + world_renderer.renderScale * camera.y) / world_renderer.renderScale / 2);
}
function setMouseDown(down: boolean) {
    input.mouseDown = down;
}

export const prevInput = previous as Input;
export default input as CurrentInput;