import { artwork } from './art.js';
export const images = {};
export function loadImages() {
  return Promise.all(Object.keys(artwork).map(id => new Promise((ok) => {
    const im = new Image();
    im.onload = () => { images[id] = im; ok(); };
    im.onerror = () => { console.warn('图片未能载入', artwork[id]); ok(); };
    im.src = artwork[id];
  })));
}
