import { Container, Text } from "pixi.js";

/**
 * Performance monitor HUD display component.
 * 
 * Displays real-time performance metrics including FPS, bullet count, and enemy count.
 * Extends Container to be renderable as part of the game's display hierarchy.
 * 
 * @class PerfMonitor
 * @extends {Container}
 * 
 * @example
 * const monitor = new PerfMonitor();
 * stage.addChild(monitor);
 * monitor.update(60, 5, 10);
 */
export class PerfMonitor extends Container {
    private readonly text: Text;

    constructor() {
        super();
        this.text = new Text({
            text: '',
            style: { fill: '#00ff00', fontSize: 14, fontFamily: 'monospace' }
        });
        this.addChild(this.text);
    }

    public update(fps: number, bullets: number, enemies: number) {
        this.text.text =
            `FPS: ${Math.round(fps)}\n` +
            `BULLETS: ${bullets}\n` +
            `ENEMIES: ${enemies}`;
    }
}