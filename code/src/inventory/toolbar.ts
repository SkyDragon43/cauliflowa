


const toolbar = {

    getElement
}

const toolbarElement = createToolboar();

function createToolboar(): HTMLElement {
    const toolbarElement: HTMLDivElement = document.createElement('div');
    toolbarElement.id = "toolbar";

    const container = document.createElement('div');
    toolbarElement.appendChild(container);


    const toolbar = ['plant', 'water', 'trash'];
    for (const action of toolbar) {
        const button: HTMLInputElement = document.createElement('input');
        button.type = 'checkbox';
        button.name = 'toolbar';
        button.value = action;

        button.onclick = () => {
            
            if (!button.checked) {
                return;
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


function getElement(): HTMLElement {
    return toolbarElement;
}

export default toolbar