/** Точка входу. */
import './styles/main.css';
import './styles/scenes.css';
import './styles/comfort.css';
import { createApp } from './app.js';
import { registerOffline } from './core/offline.js';
import { TASKS } from './tasks/registry.js';

createApp(TASKS);
registerOffline();
