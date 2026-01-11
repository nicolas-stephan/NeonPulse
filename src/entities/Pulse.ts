import { Particle, Texture } from "pixi.js";
import type { IPoolable } from "../core/ObjectPool";
import { Time } from "../utils/Time";

/**
 * Represents a visual pulse effect that expands over time and fades out.
 * 
 * The pulse starts small and grows at a randomized speed until it reaches its lifetime,
 * at which point it becomes inactive. Implements object pooling for efficient reuse.
 * 
 * @implements {IPoolable}
 * 
 * @example
 * ```typescript
 * const pulse = new Pulse(texture);
 * pulse.init(100, 100, 0xFF0000);
 * // In game loop:
 * pulse.update();
 * ```
 * 
 * @constructor
 * @param {Texture} texture - The texture to use for the pulse's visual representation.
 */
export class Pulse implements IPoolable {
    private static readonly LIFETIME: number = 0.2;
    private static readonly MAX_EXPAND_SPEED: number = 7.0;
    private static readonly MIN_EXPAND_SPEED: number = 3.0;

    private expandSpeed: number = Pulse.MIN_EXPAND_SPEED;
    private elapsedTime: number = 0;

    public view: Particle;
    public active: boolean = false;
    public poolIndex: number = -1;

    public get isAlive(): boolean { return this.elapsedTime < Pulse.LIFETIME; }

    constructor(texture: Texture) {
        this.view = new Particle(texture);
        this.view.anchorX = 0.5;
        this.view.anchorY = 0.5;
    }

    public init(x: number, y: number, color: number) {
        this.expandSpeed = Pulse.MIN_EXPAND_SPEED + Math.random() * (Pulse.MAX_EXPAND_SPEED - Pulse.MIN_EXPAND_SPEED);
        this.view.x = x;
        this.view.y = y;
        this.view.tint = color;
        this.view.scaleX = 0.1;
        this.view.scaleY = 0.1;
        this.view.alpha = 1;
        this.elapsedTime = 0;
    }

    public update() {
        this.view.scaleX += this.expandSpeed * Time.deltaTime;
        this.view.scaleY += this.expandSpeed * Time.deltaTime;
        this.elapsedTime += Time.deltaTime;
    }

    public reset() {
        this.view.alpha = 0;
    }
}