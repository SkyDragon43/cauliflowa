export type TooltipDisplay = {
  tooltip: string;
};

const element = document.createElement('div');
let text = '';
element.id = 'tooltip';

document.addEventListener('mouseover', (event) => {
  const hoveredElement = event.target;
  if (
    hoveredElement &&
    'tooltip' in hoveredElement &&
    typeof hoveredElement.tooltip === 'string'
  ) {
    element.innerText = hoveredElement.tooltip;
    text = hoveredElement.tooltip;
  } else {
    element.innerText = '';
    text = '';
  }
});
document.addEventListener('mousemove', (e) => {
  if (text !== '') {
    element.style.left = `${e.clientX}px`;
    element.style.top = `${e.clientY}px`;
  }
});

export default { element };
