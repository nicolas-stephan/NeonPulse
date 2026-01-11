import { Particle, Texture } from "pixi.js";
import type { IPoolable } from "../core/ObjectPool";

/**
 * Represents an enemy entity in the game with pooling support.
 * 
 * @implements {IPoolable}
 * 
 * @property {Particle} view - The visual representation of the enemy as a particle.
 * 
 * @example
 * const enemy = new Enemy(texture);
 * enemy.view.x = 100;
 * enemy.view.y = 100;
 * 
 * @constructor
 * @param {Texture} texture - The texture to use for the enemy's visual representation.
 */
export class Enemy implements IPoolable {
    public poolIndex: number = -1;
    public view: Particle;
    public active: boolean = false;

    public get x() { return this.view.x; }
    public get y() { return this.view.y; }
    public get radius() { return 8; }

    constructor(texture: Texture) {
        this.view = new Particle(texture);
        this.view.anchorX = 0.5;
        this.view.anchorY = 0.5;
    }

    reset() {
        this.view.x = -2000;
        this.view.y = -2000;
    }
}