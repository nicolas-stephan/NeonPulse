import { Container, Graphics, ParticleContainer, Texture, type Renderer } from 'pixi.js';
import { Bullet } from '../entities/Bullet';
import { ObjectPool } from '../core/ObjectPool';
import { ScreenUtils } from '../utils/Screen';
import { Config } from '../Config';
import { Time } from '../utils/Time';
import type { IDistributedUpdateable } from '../core/update/DistributedUpdateWrapper';

/**
 * Manages a pool of bullets with distributed update capabilities.
 * Handles spawning, despawning, and updating bullet positions using an object pool pattern.
 * Supports distributed updates across multiple slices for performance optimization.
 * 
 * @implements {IDistributedUpdateable}
 * 
 * @example
 * ```typescript
 * const bulletManager = new BulletManager(container, renderer);
 * bulletManager.spawn(100, 100, Math.PI / 4, 500);
 * bulletManager.update(0, 1);
 * ```
 */
export class BulletManager implements IDistributedUpdateable {
    private readonly pool: ObjectPool<Bullet>;
    private readonly container: ParticleContainer;
    private readonly texture: Texture;

    public get activeObjects() { return this.pool.activeObjects; }

    constructor(parent: Container, renderer: Renderer) {
        const graphics = new Graphics()
            .circle(0, 0, 4)
            .fill(Config.BULLET.COLOR);
        this.texture = renderer.generateTexture(graphics);
        graphics.destroy();

        this.container = new ParticleContainer({
        });
        parent.addChild(this.container);
        this.pool = new ObjectPool(() => {
            const bullet = new Bullet(this.texture);
            this.container.addParticle(bullet.view);
            return bullet;
        });
    }

    public spawn(x: number, y: number, rotation: number, speed: number) {
        const bullet = this.pool.get();
        bullet.view.x = x;
        bullet.view.y = y;
        bullet.velocity.x = Math.cos(rotation) * speed;
        bullet.velocity.y = Math.sin(rotation) * speed;
    }

    public despawn(bullet: Bullet) {
        this.pool.release(bullet);
    }

    public update(sliceIndex: number, totalSlices: number) {
        const active = this.pool.activeObjects;
        for (let i = active.length - 1; i >= 0; i--) {
            const bullet = active[i];
            bullet.view.x += bullet.velocity.x * Time.deltaTime;
            bullet.view.y += bullet.velocity.y * Time.deltaTime;
        }

        for (let i = active.length - 1 - sliceIndex; i >= 0; i -= totalSlices) {
            const bullet = active[i];
            if (this.isOutOfBounds(bullet))
                this.pool.release(bullet);
        }
    }

    public reset() {
        this.pool.releaseAll();
    }

    private isOutOfBounds(bullet: Bullet) {
        return ScreenUtils.isOutOfBounds(bullet.view.x, bullet.view.y, 50);
    }
}