import camera from "./rendering/camera";
import world_renderer from "./rendering/world_renderer";

const input = {
    mouseDown: false,
    mouseX: 0,
    mouseY: 0,
    worldX: 0,
    worldY: 0,
    updateWorldPos,
}


function updateWorldPos() {
    input.worldX = Math.floor((input.mouseX + world_renderer.renderScale * camera.x) / world_renderer.renderScale / 2);
    input.worldY = Math.floor((input.mouseY + world_renderer.renderScale * camera.y) / world_renderer.renderScale / 2);
}

export default input