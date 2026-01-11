import { Container, Graphics, } from 'pixi.js';

/**
 * Abstract base class for creating panel UI components.
 * Extends Container to provide a visual panel with a semi-transparent background.
 * 
 * @abstract
 * @class BasePanel
 * @extends {Container}
 * 
 * @example
 * ```typescript
 * class MyPanel extends BasePanel {
 *   public resize(w: number, h: number): void {
 *     this.drawBackground(w, h);
 *   }
 * }
 * ```
 */
export abstract class BasePanel extends Container {
    protected readonly background: Graphics;

    constructor() {
        super();
        this.background = new Graphics();
        this.addChild(this.background);
        this.visible = false;
    }

    public abstract resize(w: number, h: number): void;

    protected drawBackground(w: number, h: number, alpha = 0.8) {
        this.background.clear()
            .rect(0, 0, w, h)
            .fill({ color: 0x000000, alpha });
    }
}