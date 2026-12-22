/** Точка входу. */
import './styles/main.css';
import './styles/scenes.css';
import { createApp } from './app.js';
import { TASKS } from './tasks/registry.js';

createApp(TASKS);
