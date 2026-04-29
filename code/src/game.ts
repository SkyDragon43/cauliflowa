import { Plant } from './garden/objects/plant';
import tiles from './garden/tiles';
import { Layer, World } from './garden/world';
import input, { InteractMode } from './input';
import inventory from './inventory/inventory';
import toolbar from './inventory/toolbar';
import camera from './rendering/camera';
import tooltip from './tooltip';
import webgl from './webgl';

export interface GameHTMLMenu extends HTMLElement {
  closed(game: GardenGame): void;
  opened(game: GardenGame): void;
}

export class GardenGame {
  readonly #element: HTMLDivElement;
  readonly world: World;

  interact_mode: InteractMode = InteractMode.NONE;

  #active_menu?: GameHTMLMenu;

  constructor(game: HTMLDivElement) {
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

  public update() {
    if (input.mouseLeftDown && !input.mouseRightDown && webgl.canvas.hovered) {
      switch (this.interact_mode) {
        case InteractMode.NONE:
          break;
        case InteractMode.PLANT: {
          const selectedPlant = inventory.getSelectedPlant();
          if (selectedPlant) {
            this.world.setObject(
              input.tileX,
              input.tileY,
              new Plant(selectedPlant),
            );
            this.world.setTile(
              Layer.OBJECTS,
              input.tileX,
              input.tileY,
              tiles.plant,
            );
          }
          break;
        }
        case InteractMode.WATER: {
          const obj = this.world.getObject(input.tileX, input.tileY);
          if (obj instanceof Plant) {
            obj.addWater(0.05);
          }
          break;
        }
        case InteractMode.TRASH:
          this.world.setObject(input.tileX, input.tileY, null);
          this.world.setTile(
            Layer.OBJECTS,
            input.tileX,
            input.tileY,
            tiles.air,
          );
          break;
      }
    }

    const cameraMovement = { x: 0, y: 0 };
    const moveSpeed = 0.2;
    if (input.isKeyDown('KeyW')) cameraMovement.y -= moveSpeed;
    if (input.isKeyDown('KeyS')) cameraMovement.y += moveSpeed;
    if (input.isKeyDown('KeyD')) cameraMovement.x += moveSpeed;
    if (input.isKeyDown('KeyA')) cameraMovement.x -= moveSpeed;
    const lengthSq =
      cameraMovement.x * cameraMovement.x + cameraMovement.y * cameraMovement.y;
    if (lengthSq > 0) {
      const length = Math.sqrt(lengthSq);
      camera.targetX += cameraMovement.x / length;
      camera.targetY += cameraMovement.y / length;
    }

    this.world.update();

    // Update the previous input at the end of the update loop.
    input.updatePrevious();
  }
}
