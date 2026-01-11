import { Container, Graphics, ParticleContainer, Texture, type Renderer } from 'pixi.js';
import { Enemy } from '../entities/Enemy';
import { ObjectPool } from '../core/ObjectPool';
import { ScreenUtils } from '../utils/Screen';
import { Config } from '../Config';
import { ChoasMode } from '../utils/ChaosMode';
import { Time } from '../utils/Time';
import type { Player } from '../entities/Player';
import type { IUpdatable } from '../core/update/IUpdateable';

/**
 * Manages the spawning, updating, and lifecycle of enemies in the game.
 * 
 * Uses an object pool for efficient memory management and a particle container
 * for optimized rendering. Handles enemy movement toward the player with
 * dynamic spawn rates that scale with game progression and chaos mode.
 * 
 * @implements {IUpdatable}
 * 
 * @example
 * ```typescript
 * const enemyManager = new EnemyManager(parent, renderer, player);
 * enemyManager.onKilled = (enemy) => console.log('Enemy defeated');
 * ```
 */
export class EnemyManager implements IUpdatable {
    private readonly player: Player;
    private readonly pool: ObjectPool<Enemy>;
    private readonly container: ParticleContainer;
    private readonly texture: Texture;

    private spawnTimer: number = 0;
    private rotationTimer: number = 0;

    public get activeObjects() { return this.pool.activeObjects; }
    public onKilled?: (enemy: Enemy) => void;

    constructor(
        parent: Container,
        renderer: Renderer,
        player: Player
    ) {
        this.player = player;
        const graphics = new Graphics()
            .poly([-10, -15, 20, 0, -10, 15])
            .fill(Config.ENEMY.COLOR);
        this.texture = renderer.generateTexture(graphics);
        graphics.destroy();

        this.container = new ParticleContainer({
            dynamicProperties: {
                position: true,
                rotation: true,
            }
        });
        parent.addChild(this.container);

        this.pool = new ObjectPool(() => {
            const enemy = new Enemy(this.texture);
            this.container.addParticle(enemy.view);
            return enemy;
        });
    }

    public spawnCluster(count: number) {
        const baseAngle = Math.random() * Math.PI * 2;
        const radius = Math.max(ScreenUtils.width, ScreenUtils.height) / 1.5;
        const centerX = ScreenUtils.width / 2 + Math.cos(baseAngle) * radius;
        const centerY = ScreenUtils.height / 2 + Math.sin(baseAngle) * radius;

        for (let i = 0; i < count; i++) {
            const enemy = this.pool.get();
            enemy.view.x = centerX + (Math.random() - 0.5) * 100;
            enemy.view.y = centerY + (Math.random() - 0.5) * 100;
        }
    }

    public despawn(enemy: Enemy) {
        this.onKilled?.(enemy);
        this.pool.release(enemy);
    }

    public update() {
        const dt = Time.deltaTime;
        this.spawnTimer += dt;

        const progress = Math.min(Time.timeSinceStartup / Config.GAME.TIME_BEFORE_CHAOS, 1);

        let currentInterval: number;
        let currentCount: number;
        if (ChoasMode.isActive) {
            currentInterval = Config.ENEMY.CHAOS.SPAWN_INTERVAL;
            currentCount = Config.ENEMY.CHAOS.SPAWN_COUNT;
        } else {
            currentInterval = this.lerp(Config.ENEMY.START_INTERVAL, Config.ENEMY.END_INTERVAL, progress);
            currentCount = Math.floor(this.lerp(Config.ENEMY.START_COUNT, Config.ENEMY.END_COUNT, progress));
        }

        if (this.spawnTimer >= currentInterval) {
            this.spawnCluster(currentCount);
            this.spawnTimer = 0;
        }

        this.updateMovement();
    }

    public reset(): void {
        this.spawnTimer = 0;
        this.pool.releaseAll();
    }

    private updateMovement() {
        const activeEnemies = this.pool.activeObjects;
        const px = this.player.x;
        const py = this.player.y;
        const dt = Time.deltaTime;
        const speed = Config.ENEMY.SPEED;
        this.rotationTimer += dt;
        const currentGroup = Math.floor(this.rotationTimer / 0.016) % 4;

        for (let i = activeEnemies.length - 1; i >= 0; i--) {
            const enemy = activeEnemies[i];
            const ev = enemy.view;
            const dx = px - ev.x;
            const dy = py - ev.y;

            const distSq = dx * dx + dy * dy;

            if (distSq < 1) continue;

            const invDist = 1 / Math.sqrt(distSq);

            const moveStep = speed * dt * invDist;

            ev.x += dx * moveStep;
            ev.y += dy * moveStep;

            if (i % 4 === currentGroup)
                ev.rotation = Math.atan2(dy, dx);
        }
    }

    private lerp(start: number, end: number, t: number): number {
        return start * (1 - t) + end * t;
    }
}