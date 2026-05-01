import { Plant } from './garden/objects/plant';
import tiles from './garden/tiles';
import { Layer, World } from './garden/world';
import input, { InteractMode } from './input';
import tooltip from './tooltip';
import inventory from './ui/inventory';
import toolbar from './ui/toolbar';
import webgl from './webgl';

/**
 * A menu that can be shown by the game.
 * This should probably go in its own module somewhere.
 */
export interface GameHTMLMenu extends HTMLElement {
  closed(game: Cauliflowa): void;
  opened(game: Cauliflowa): void;
}

/**
 * The main game class. This class handles all the gameplay related logic and the html elements that make up the game.
 */
export class Cauliflowa {
  /**
   * The main element of this game.
   */
  readonly element: HTMLDivElement;
  readonly world: World;

  interact_mode: InteractMode = InteractMode.NONE;

  #active_menu?: GameHTMLMenu;

  /**
   * Creates a new game.
   */
  constructor() {
    this.element = document.createElement('div');
    this.element.id = 'garden';

    // Add canvas to game element
    this.element.appendChild(webgl.canvas);

    this.element.appendChild(toolbar.createToolboar(this));
    this.element.appendChild(tooltip.element);

    this.world = new World(80, 50);

    for (let x = 0; x < this.world.width; x++) {
      for (let y = 0; y < this.world.height; y++) {
        this.world.setTile(Layer.BACKGROUND, x, y, tiles.grass);
      }
    }
    this.world.setTile(Layer.OBJECTS, 15, 6, tiles.house);
  }

  public setActiveMenu(element?: GameHTMLMenu) {
    if (this.#active_menu !== element) {
      if (this.#active_menu) {
        this.#active_menu.closed(this);
        this.element.removeChild(this.#active_menu);
      }
      this.#active_menu = element;
      if (this.#active_menu) {
        this.element.appendChild(this.#active_menu);
        this.#active_menu.opened(this);
      }
    }
  }

  /**
   * Update game logic!
   */
  public update() {
    // Do stuff depending on the interact mode when left click is held
    if (input.mouseLeftDown && !input.mouseRightDown && webgl.canvas.hovered) {
      switch (this.interact_mode) {
        case InteractMode.NONE:
          break;
        case InteractMode.PLANT: {
          const selectedPlant = inventory.getSelectedPlant();
          if (selectedPlant) {
            if (
              this.world.getTile(Layer.OBJECTS, input.tileX, input.tileY) ===
              tiles.air
            ) {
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
        case InteractMode.TRASH: {
          const obj = this.world.getObject(input.tileX, input.tileY);
          if (obj instanceof Plant) {
            this.world.setObject(input.tileX, input.tileY, null);
            this.world.setTile(
              Layer.OBJECTS,
              input.tileX,
              input.tileY,
              tiles.air,
            );
          }
          break;
        }
      }
    }

    // Update the world
    this.world.update();
  }
}
