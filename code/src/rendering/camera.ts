

const camera = {
    x: 0,
    y: 0,
    targetX: 0,
    targetY: 0,
    scale: 1,
    targetScale: 1,
    updateCamera,

    zoom(factor: number, toX: number, toY: number) {
        const previousScale = this.targetScale;
        this.targetScale *= factor;
        if (camera.targetScale < 1) camera.targetScale = 1;
        else if (camera.targetScale > 16) camera.targetScale = 16;
        if (previousScale === this.targetScale) {
            return;
        }
        const effectiveFactor = previousScale / this.targetScale;

        this.targetX -= (this.x - toX) - (this.x - toX) * effectiveFactor;
        this.targetY -= (this.y - toY) - (this.y - toY) * effectiveFactor;
    }
}
export default camera
/**
 * Updates the camera by moving it towards the target position and scale.
 */
function updateCamera() {
    
    camera.x += (camera.targetX - camera.x) * 0.25;
    camera.y += (camera.targetY - camera.y) * 0.25;

    camera.scale += (camera.targetScale - camera.scale) * 0.25;
}

