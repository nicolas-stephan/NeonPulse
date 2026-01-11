import { Sprite, Texture } from "pixi.js";
import type { IPoolable } from "../core/ObjectPool";
import type { WeaponConfig } from "./Weapon";
import { Time } from "../utils/Time";

/**
 * Represents a loot item that can be picked up by the player.
 * 
 * They display a pulsing animation effect and are associated with a weapon configuration.
 * 
 * @implements {IPoolable}
 * 
 * @property {Sprite} view - The sprite used to render the loot item
 * @property {WeaponConfig} weaponConfig - The weapon configuration associated with this loot
 * 
 * @example
 * const loot = new Loot(texture);
 * loot.init(100, 200, weaponConfig);
 * loot.update(); // Call each frame
 * 
 * @constructor
 * @param {Texture} texture - The texture to use for the loot's visual representation.
 */
export class Loot implements IPoolable {
    private static readonly MAX_LIFE_IN_SECONDS = 5;

    private elapsedTimeInSeconds: number = 0;

    public view: Sprite;
    public active: boolean = false;
    public poolIndex: number = -1;
    public weaponConfig!: WeaponConfig;

    public get x() { return this.view.x; }
    public get y() { return this.view.y; }
    public get radius() { return 10 * this.view.scale.x; }

    public get isAlive(): boolean {
        return this.elapsedTimeInSeconds < Loot.MAX_LIFE_IN_SECONDS;
    }

    constructor(texture: Texture) {
        this.view = new Sprite(texture);
        this.view.anchor.set(0.5);
        this.view.blendMode = 'add';
    }

    public init(x: number, y: number, config: WeaponConfig) {
        this.view.position.set(x, y);
        this.weaponConfig = config;
        this.elapsedTimeInSeconds = 0;
        this.view.alpha = 1;
        this.view.tint = config.color;
        this.view.scale.set(1);
        this.view.visible = true;
        this.active = true;
    }

    public update() {
        this.elapsedTimeInSeconds += Time.deltaTime;
        this.view.scale.set(1 + ((Math.sin(Time.timeSinceStartup + this.elapsedTimeInSeconds) + 1) / 2) * .5);

        if (this.elapsedTimeInSeconds > 4)
            this.view.alpha = Loot.MAX_LIFE_IN_SECONDS - this.elapsedTimeInSeconds;
    }

    public reset() {
        this.view.visible = false;
    }
}