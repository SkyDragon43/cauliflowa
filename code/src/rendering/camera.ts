

const camera = {
    x: 0,
    y: 0,
    targetX: 0,
    targetY: 0,
    scale: 1,
    updateCamera
}
export default camera
/**
 * Updates the camera by moving it towards the target position and scale.
 */
function updateCamera() {
    
    camera.x += (camera.targetX - camera.x) * 0.25;
    camera.y += (camera.targetY - camera.y) * 0.25;
}

