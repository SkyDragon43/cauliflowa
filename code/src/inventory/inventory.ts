import type { GameHTMLMenu, GardenGame } from "../game";
import plants, { type PlantType } from "../garden/plants";
import { type TooltipDisplay } from "../tooltip";




const element = createElement();
var selectedPlant: undefined | PlantType = undefined;
const inventory = {
    getElement,
    getSelectedPlant() {
        return selectedPlant;
    }
}

function getElement() : GameHTMLMenu {
    return element;
}
function createElement(): GameHTMLMenu {
    const inventoryElement: GameHTMLMenu = document.createElement('div') as unknown as GameHTMLMenu;
    inventoryElement.opened = (game: GardenGame) => {

    };
    inventoryElement.closed = (game: GardenGame) => {

    };
    inventoryElement.id = "inventory";

    const container = document.createElement('div');
    inventoryElement.appendChild(container);

    const scrollContainer = document.createElement('div');
    container.appendChild(scrollContainer);
    scrollContainer.id = 'scroll'
    for (const plantType of Object.values(plants)) {
        const button: HTMLInputElement = document.createElement('input');
        button.type = 'checkbox';
        button.name = 'inventory';
        button.value = plantType;
        button.classList.add('toggle');

        (button as unknown as TooltipDisplay).tooltip = plantType;

        button.onclick = () => {

            if (!button.checked) {
                selectedPlant = undefined;
                return;
            } else {
                selectedPlant = plantType;
            }

            // Uncheck siblings
            if (button.parentElement !== null) {
                const children = button.parentElement.children;
                for (const child of children) {
                    if (child instanceof HTMLInputElement && child.type === 'checkbox' && child.name === 'inventory' && child !== button) {
                        child.checked = false;
                    }
                }
            }
        };
        
        scrollContainer.appendChild(button);
    }
    

    return inventoryElement;
}


export default inventory