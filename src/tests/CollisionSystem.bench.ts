import { bench, describe } from 'vitest';
import { CollisionSystem } from '../core/CollisionSystem';

class BenchEntity {
    public id: number;
    public x: number;
    public y: number;
    public radius: number;
    public vx: number;
    public vy: number;
    public alive: boolean;

    constructor(id: number, x: number, y: number, radius: number) {
        this.id = id;
        this.x = x;
        this.y = y;
        this.radius = radius;
        this.vx = (Math.random() - 0.5) * 10;
        this.vy = (Math.random() - 0.5) * 10;
        this.alive = true;
    }

    update() {
        if (!this.alive) return;
        this.x += this.vx;
        this.y += this.vy;

        if (this.x < 0 || this.x > 2000) this.vx *= -1;
        if (this.y < 0 || this.y > 2000) this.vy *= -1;
    }
}

class BenchManager {
    private entities: BenchEntity[] = [];
    private spawnQueue: BenchEntity[] = [];
    public despawnCount = 0;


    get activeObjects(): BenchEntity[] {
        return this.entities.filter(e => e.alive);
    }

    spawn(entity: BenchEntity) {
        this.spawnQueue.push(entity);
    }

    despawn(entity: BenchEntity) {
        entity.alive = false;
        this.despawnCount++;
    }

    update() {
        this.entities = this.entities.filter(e => e.alive);

        if (this.spawnQueue.length > 0) {
            this.entities.push(...this.spawnQueue);
            this.spawnQueue.length = 0;
        }

        for (const entity of this.entities)
            entity.update();
    }

    reset(count: number, radius: number, worldSize: number = 2000) {
        this.entities = [];
        this.spawnQueue = [];
        this.despawnCount = 0;

        for (let i = 0; i < count; i++) {
            const entity = new BenchEntity(
                i,
                Math.random() * worldSize,
                Math.random() * worldSize,
                radius
            );
            this.entities.push(entity);
        }
    }
}

function createRealisticBench(
    bulletCount: number,
    enemyCount: number,
    lootCount: number,
    description: string,
    frames: number = 60
) {
    const enemies = new BenchManager();
    const bullets = new BenchManager();
    const loots = new BenchManager();

    let system: CollisionSystem;
    let player = {
        x: 1000,
        y: 1000,
        radius: 20,
        hitCount: 0,
        weaponCount: 0,
        hit() { this.hitCount++; },
        assignWeapon() { this.weaponCount++; }
    };

    return {
        description: `${description}: ${bulletCount}b × ${enemyCount}e (${frames}f)`,
        setup: () => {
            enemies.reset(enemyCount, 15);
            bullets.reset(bulletCount, 5);
            loots.reset(lootCount, 8);

            system = new CollisionSystem(
                enemies as any,
                bullets as any,
                loots as any,
                player as any
            );

            player.hitCount = 0;
            player.weaponCount = 0;
        },
        run: () => {
            for (let frame = 0; frame < frames; frame++) {
                enemies.update();
                bullets.update();
                loots.update();

                const angle = (frame / frames) * Math.PI * 2;
                player.x = 1000 + Math.cos(angle) * 500;
                player.y = 1000 + Math.sin(angle) * 500;

                if (bullets.activeObjects.length < bulletCount * 0.5) {
                    for (let i = 0; i < Math.min(50, bulletCount * 0.1); i++) {
                        bullets.spawn(new BenchEntity(
                            Date.now() + i,
                            player.x,
                            player.y,
                            5
                        ));
                    }
                }

                system.update(frame % 4, 4);
            }
        }
    };
}

describe('Realistic Collision System Benchmarks', () => {
    const scenarios = [
        [100, 1000, 50, "Small Scale", 60],
        [500, 2000, 100, "Medium Scale", 60],
        [1000, 5000, 100, "Large Scale (Horde)", 60],
        [5000, 500, 100, "Bullet Hell", 60],
        [3000, 3000, 100, "Chaos Mode", 60],
        [5000, 5000, 100, "Extreme (5k/5k)", 60],
        [10000, 10000, 100, "Ultra Extreme (10k/10k)", 60],
    ] as const;

    scenarios.forEach(([bulletCount, enemyCount, lootCount, description, frames]) => {
        const test = createRealisticBench(bulletCount, enemyCount, lootCount, description, frames);

        bench(test.description, test.run, {
            setup: test.setup,
            iterations: 5,
            warmupIterations: 2,
            throws: true,
        });
    });
});

describe('Single Frame Microbenchmarks', () => {
    const scenarios = [
        { bulletCount: 5000, enemyCount: 5000, description: "5k/5k Single Frame" },
        { bulletCount: 10000, enemyCount: 10000, description: "10k/10k Single Frame" },
    ] as const;
    scenarios.forEach(({ bulletCount, enemyCount, description }) => {
        let system: CollisionSystem;
        const enemies = new BenchManager();
        const bullets = new BenchManager();
        const loots = new BenchManager();

        bench(description, () => {
            for (const e of enemies.activeObjects) e.update();
            for (const b of bullets.activeObjects) b.update();

            system.update(0, 1);
        }, {
            setup: () => {

                enemies.reset(enemyCount, 15);
                bullets.reset(bulletCount, 5);
                loots.reset(50, 8);

                system = new CollisionSystem(
                    enemies as any,
                    bullets as any,
                    loots as any,
                    { x: 1000, y: 1000, radius: 20, hit() { }, assignWeapon() { } } as any
                );
            },
            iterations: 60,
            warmupIterations: 10,
        });
    });
});

describe('Movement Pattern Tests', () => {

    const scenarios = [
        { description: "Static (0% move)", movePercent: 0 },
        { description: "Slow (20% move)", movePercent: 0.2 },
        { description: "Medium (50% move)", movePercent: 0.5 },
        { description: "Fast (100% move)", movePercent: 1.0 }
    ] as const;

    scenarios.forEach(({ description, movePercent }) => {
        const entitiesCount = 3000;
        let system: CollisionSystem;
        const enemies = new BenchManager();
        const bullets = new BenchManager();
        const loots = new BenchManager();

        bench(`3k bullets × 3k enemies - ${description}`,
            () => {
                const enemiesActiveObjects = enemies.activeObjects;
                const enemiesMoveCount = Math.floor(enemiesActiveObjects.length * movePercent);
                for (let i = 0; i < enemiesMoveCount; i++)
                    enemiesActiveObjects[i].update();

                const bulletsActiveObjects = bullets.activeObjects;
                const bulletsMoveCount = Math.floor(bulletsActiveObjects.length * movePercent);
                for (let i = 0; i < bulletsMoveCount; i++)
                    bulletsActiveObjects[i].update();

                system.update(0, 1);
            },
            {
                setup: () => {
                    enemies.reset(entitiesCount, 15);
                    bullets.reset(entitiesCount, 5);
                    loots.reset(50, 8);

                    system = new CollisionSystem(
                        enemies as any,
                        bullets as any,
                        loots as any,
                        { x: 1000, y: 1000, radius: 20, hit() { }, assignWeapon() { } } as any
                    );
                },
                iterations: 60,
                warmupIterations: 10,
                throws: true,
            }
        );
    });
});