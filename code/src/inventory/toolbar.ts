import type { GardenGame } from "../game";
import { InteractMode } from "../input";
import inventory from "./inventory";



const toolbar = {
    createToolboar
}

function createToolboar(game: GardenGame): HTMLElement {
    const toolbarElement: HTMLDivElement = document.createElement('div');
    toolbarElement.id = "toolbar";

    const container = document.createElement('div');
    toolbarElement.appendChild(container);

    const toolbar = [InteractMode.PLANT, InteractMode.WATER, InteractMode.TRASH];
    for (const action of toolbar) {
        const button: HTMLInputElement = document.createElement('input');
        button.type = 'checkbox';
        button.name = 'toolbar';
        button.classList.add('toggle');
        button.value = action;

        button.onclick = () => {
            
            if (!button.checked) {
                game.interact_mode = InteractMode.NONE;
                game.setActiveMenu(undefined);
                return;
            } else {
                game.interact_mode = action;
                if (action === 'plant') {
                    game.setActiveMenu(inventory.getElement());
                } else {
                    game.setActiveMenu(undefined);
                }
            }
            // Uncheck siblings
            if (button.parentElement !== null) {
                const children = button.parentElement.children;
                for (const child of children) {
                    if (child instanceof HTMLInputElement && child.type === 'checkbox' && child.name === 'toolbar' && child !== button) {
                        child.checked = false;
                    }
                }
            }
        };
        
        container.appendChild(button);
    }


    return toolbarElement;
}


export default toolbar