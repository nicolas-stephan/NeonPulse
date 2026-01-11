import { Container, Graphics, type Renderer } from "pixi.js";
import { ObjectPool } from "../core/ObjectPool";
import { Loot } from "../entities/Loot";
import { LOOTABLE_WEAPONS } from "../entities/Weapon";
import { ChoasMode } from "../utils/ChaosMode";
import { Config } from "../Config";
import type { IUpdatable } from "../core/update/IUpdateable";

/**
 * Manages the lifecycle and behavior of loot objects in the game.
 * Uses an object pool for efficient creation and recycling of loot instances.
 * 
 * @implements {IUpdatable}
 * 
 * @example
 * ```typescript
 * const lootManager = new LootManager(container, renderer);
 * lootManager.trySpawn(100, 50); // Chance-based spawn
 * lootManager.update(); // Call each frame
 * ```
 */
export class LootManager implements IUpdatable {
    private pool: ObjectPool<Loot>;
    private container: Container;

    public get activeObjects() { return this.pool.activeObjects; }

    constructor(parent: Container, renderer: Renderer) {
        this.container = new Container();
        parent.addChild(this.container);

        const g = new Graphics().poly([0, -10, 10, 0, 0, 10, -10, 0]).fill(0xFFFFFF);
        const tex = renderer.generateTexture(g);

        this.pool = new ObjectPool(() => {
            const loot = new Loot(tex);
            this.container.addChild(loot.view);
            return loot;
        });
    }

    public trySpawn(x: number, y: number) {
        const chance = ChoasMode.isActive ? Config.LOOT.CHAOS_DROP_CHANCE : Config.LOOT.DROP_CHANCE;
        if (Math.random() < chance)
            this.spawn(x, y, LOOTABLE_WEAPONS[Math.floor(Math.random() * LOOTABLE_WEAPONS.length)]);
    }

    public spawn(x: number, y: number, weaponConfig: any) {
        const loot = this.pool.get();
        loot.init(x, y, weaponConfig);
    }

    public despawn(loot: Loot) {
        this.pool.release(loot);
    }

    public update() {
        const active = this.pool.activeObjects;
        for (let i = active.length - 1; i >= 0; i--) {
            const loot = active[i];
            loot.update();
            if (!loot.isAlive)
                this.pool.release(loot);
        }
    }

    public reset() {
        this.pool.releaseAll();
    }
}