let zoomX = 0;
let zoomY = 0;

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

    zoomX = toX;
    zoomY = toY;
  },
};

function adjustZoom(delta: number) {
  const oldScale = camera.scale;

  camera.scale += delta;

  const factor = oldScale / camera.scale;

  const dX = zoomX + (camera.x - zoomX) * factor - camera.x;
  const dY = zoomY + (camera.y - zoomY) * factor - camera.y;
  camera.x += dX;
  camera.y += dY;
  camera.targetX += dX;
  camera.targetY += dY;
}
export default camera;
/**
 * Updates the camera by moving it towards the target position and scale.
 */
function updateCamera() {
  camera.x += (camera.targetX - camera.x) * 0.25;
  camera.y += (camera.targetY - camera.y) * 0.25;

  const zoomAmount = (camera.targetScale - camera.scale) * 0.25;
  adjustZoom(zoomAmount);
}
