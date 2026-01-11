import { Application } from 'pixi.js';
import { Game } from './core/Game';

(async () => {
    const app = new Application();
    await app.init({
        webgl: {},
        background: '#020205',
        resizeTo: window,
        antialias: true,
    });


    document.body.appendChild(app.canvas);
    new Game(app);
})();