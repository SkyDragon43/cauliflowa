/**
 * Main entry point.
 */

import './styles/main.css';

import assets from './assets.ts';
import core from './core.ts';

// load assets
await assets.loadAssets();

core.startLoop();
