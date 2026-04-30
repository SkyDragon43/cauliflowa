import camera from './rendering/camera';
import world_renderer from './rendering/world_renderer';
import webgl from './webgl';

export const InteractMode = {
  NONE: 'none',
  PLANT: 'plant',
  WATER: 'water',
  TRASH: 'trash',
} as const;
export type InteractMode = (typeof InteractMode)[keyof typeof InteractMode];

type Input = {
  readonly mouseLeftDown: boolean;
  readonly mouseRightDown: boolean;
  readonly mouseX: number;
  readonly mouseY: number;
  readonly deltaX: number;
  readonly deltaY: number;
  readonly tileX: number;
  readonly tileY: number;
  readonly worldX: number;
  readonly worldY: number;
  readonly scrollY: number;
  isKeyDown(key: string): boolean;
  keyPressed(key: string): boolean;
  pressedMouseLeft(): boolean;
  pressedMouseRight(): boolean;
  moved(): boolean;
};

class InputImpl implements Input {
  keys: Map<string, boolean> = new Map<string, boolean>();
  mouseLeftDown: boolean = false;
  mouseRightDown: boolean = false;
  mouseX: number = 0;
  mouseY: number = 0;
  deltaX: number = 0;
  deltaY: number = 0;
  tileX: number = 0;
  tileY: number = 0;
  worldX: number = 0;
  worldY: number = 0;
  scrollY: number = 0;

  constructor() {}

  isKeyDown(key: string): boolean {
    return this.keys.get(key) ?? false;
  }
  pressedMouseLeft(): boolean {
    return this.mouseLeftDown && !previous.mouseLeftDown;
  }
  pressedMouseRight(): boolean {
    return this.mouseRightDown && !previous.mouseRightDown;
  }
  keyPressed(key: string): boolean {
    return this.isKeyDown(key) && !previous.isKeyDown(key);
  }
  moved(): boolean {
    return this.deltaX === 0 && this.deltaY === 0;
  }
}

interface CurrentInput extends Input {
  readonly previous: Input;
  updateInputs(): void;
}

function updateInput(destination: InputImpl, source: InputImpl): void {
  destination.mouseLeftDown = source.mouseLeftDown;
  destination.mouseRightDown = source.mouseRightDown;
  destination.mouseX = source.mouseX;
  destination.mouseY = source.mouseY;
  destination.deltaX = source.deltaX;
  destination.deltaY = source.deltaY;
  destination.worldX = source.worldX;
  destination.worldY = source.worldY;
  destination.tileX = source.tileX;
  destination.tileY = source.tileY;
  destination.scrollY = source.scrollY;

  destination.keys.clear();
  for (const [key, value] of source.keys) destination.keys.set(key, value);
}

/// INPUT STATES
const previous = new InputImpl();
const current = new InputImpl();
const pending = new InputImpl(); // Updated by events

// Add methods and fields to the current input for exporting, this seems a little hacky
(current as unknown as { previous: Input }).previous = previous;
(current as unknown as { updateInputs(): void }).updateInputs = updateInputs;

function updateInputs() {
  updateInput(previous, current);
  updateInput(current, pending);

  pending.deltaX = 0;
  pending.deltaY = 0;
  pending.scrollY = 0;
}

function setMousePos(x: number, y: number) {
  pending.mouseX = x;
  pending.mouseY = y;
  pending.deltaX = x - current.mouseX;
  pending.deltaY = y - current.mouseY;

  pending.worldX =
    ((pending.mouseX - webgl.canvas.width / 2) / camera.scale +
      world_renderer.renderScale * camera.x) /
    world_renderer.renderScale;
  pending.worldY =
    ((pending.mouseY - webgl.canvas.height / 2) / camera.scale +
      world_renderer.renderScale * camera.y) /
    world_renderer.renderScale;
  pending.tileX = Math.floor(pending.worldX);
  pending.tileY = Math.floor(pending.worldY);
}

// SETUP LISTENERS
window.addEventListener('keydown', (e) => {
  pending.keys.set(e.code, true);
});
window.addEventListener('keyup', (e) => {
  pending.keys.set(e.code, false);
});

window.addEventListener(
  'mousedown',
  (e) => {
    if (e.button === 0) {
      // left click
      pending.mouseLeftDown = true;
    } else if (e.button === 2) {
      // right click
      pending.mouseRightDown = true;
    }
    e.preventDefault();
  },
  { passive: false },
);
window.addEventListener(
  'mouseup',
  (e) => {
    if (e.button === 0) {
      // left click
      pending.mouseLeftDown = false;
    } else if (e.button === 2) {
      // right click
      pending.mouseRightDown = false;
    }
    e.preventDefault();
  },
  { passive: false },
);
window.addEventListener('mousemove', (e) => {
  setMousePos(e.clientX, e.clientY);
});
window.addEventListener('wheel', (e) => {
  setMousePos(e.clientX, e.clientY);
  pending.scrollY += e.deltaY;
});

export default current as unknown as CurrentInput;
