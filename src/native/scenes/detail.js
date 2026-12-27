import { paint } from '../edition.js';
export function draw(u) { paint(u, false); }

import { stage } from '../stage.js';
import { audio } from '../sound.js';
export function createScene() { return stage(draw, audio); }
