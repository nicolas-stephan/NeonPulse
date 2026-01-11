import type { IPoolable } from "../core/ObjectPool";
import { Particle, Texture } from "pixi.js";

/**
 * Represents a bullet entity in the game.
 * 
 * @implements {IPoolable}
 * 
 * @property {Particle} view - The visual representation of the bullet
 * @property {Object} velocity - The bullet's velocity vector
 * 
 * @example
 * const bullet = new Bullet(texture);
 * bullet.velocity.x = 10;
 * bullet.velocity.y = 5;
 * 
 * @constructor
 * @param {Texture} texture - The texture to use for the bullet's visual representation.
 */
export class Bullet implements IPoolable {
    public poolIndex: number = -1;
    public view: Particle;
    public active: boolean = false;
    public velocity: { x: number, y: number } = { x: 0, y: 0 };

    public get x() { return this.view.x; }
    public get y() { return this.view.y; }
    public get radius() { return 4; }

    constructor(texture: Texture) {
        this.view = new Particle(texture);
        this.view.anchorX = 0.5;
        this.view.anchorY = 0.5;
    }

    reset() {
        this.velocity.x = 0;
        this.velocity.y = 0;
        this.view.x = -2000;
        this.view.y = -2000;
    }
}