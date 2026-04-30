/**
 * Main entry point.
 */

import './styles/main.css';

import assets from './assets.ts';
import core from './core.ts';

// Prevent context menu
window.addEventListener(
  'contextmenu',
  (e) => {
    // Prevent rightclick menu
    e.preventDefault();
  },
  { passive: false },
);

// load assets
await assets.loadAssets();

// Add game element to the html
document.getElementById('app')?.appendChild(core.game.element);

// Start the main game loop
core.startLoop();
