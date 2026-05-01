import input from '../input';
import webgl from '../webgl';
import { renderScale } from './world_renderer';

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

  /**
   * Update the camera based on current inputs. This supports draging the camera with right click, using keys to move the camera and scaling the camera by scrolling.
   */
  applyInput() {
    if (input.mouseRightDown) {
      // drag
      this.targetX -= input.deltaX / renderScale / this.scale;
      this.targetY -= input.deltaY / renderScale / this.scale;
    }

    // Move with keys
    const cameraMovement = { x: 0, y: 0 };
    const moveSpeed = 0.1;
    if (input.isKeyDown('KeyW')) cameraMovement.y -= moveSpeed;
    if (input.isKeyDown('KeyS')) cameraMovement.y += moveSpeed;
    if (input.isKeyDown('KeyD')) cameraMovement.x += moveSpeed;
    if (input.isKeyDown('KeyA')) cameraMovement.x -= moveSpeed;
    const lengthSq =
      cameraMovement.x * cameraMovement.x + cameraMovement.y * cameraMovement.y;
    if (lengthSq > 0) {
      const length = Math.sqrt(lengthSq);
      this.targetX += cameraMovement.x / length;
      this.targetY += cameraMovement.y / length;
    }

    // Scale camera
    if (input.scrollY !== 0 && webgl.canvas.hovered) {
      const targetX = input.worldX;
      const targetY = input.worldY;
      const delta = input.scrollY;

      const factor = Math.pow(2, -delta / 100);
      this.zoom(factor, targetX, targetY);
    }
  },
  clampTo(x0: number, y0: number, x1: number, y1: number) {
    let targetX = this.targetX;
    let targetY = this.targetY;
    if (x1 < x0) {
      targetX = (x0 + x1) / 2;
    } else {
      if (targetX < x0) {
        targetX = x0;
      } else if (targetX > x1) {
        targetX = x1;
      }
    }

    if (y1 < y0) {
      targetY = (y0 + y1) / 2;
    } else {
      if (targetY < y0) {
        targetY = y0;
      } else if (targetY > y1) {
        targetY = y1;
      }
    }
    this.targetX += (targetX - this.targetX) * 0.5;
    this.targetY += (targetY - this.targetY) * 0.5;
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
