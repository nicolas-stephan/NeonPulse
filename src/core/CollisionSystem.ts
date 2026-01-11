import { EnemyManager } from '../managers/EnemyManager';
import { BulletManager } from '../managers/BulletManager';
import { SpatialHash } from '../utils/SpatialHash';
import { Enemy } from '../entities/Enemy';
import type { Player } from '../entities/Player';
import type { LootManager } from '../managers/LootManager';
import type { Bullet } from '../entities/Bullet';
import type { IDistributedUpdateable } from './update/DistributedUpdateWrapper';
import type { Loot } from '../entities/Loot';

/**
 * Manages collision detection between game entities using spatial hashing for optimization.
 * 
 * Implements distributed update processing to spread collision checks across multiple frames.
 * Handles collisions between:
 * - Bullets and enemies
 * - Player and enemies
 * - Player and loot items
 * 
 * Uses a spatial hash grid to efficiently query nearby entities and reduce collision checks.
 * 
 * @implements {IDistributedUpdateable}
 * 
 * @example
 * ```typescript
 * const collisionSystem = new CollisionSystem(enemyManager, bulletManager, lootManager, player);
 * // Called during update loop with distributed slicing
 * collisionSystem.update(0, 4); // Process 1/4 of bullets this frame
 * ```
 */
export class CollisionSystem implements IDistributedUpdateable {
    private readonly enemyHash: SpatialHash<Enemy>;
    private readonly lootHash: SpatialHash<Loot>;
    private readonly nearbyEnemyBuffer: Enemy[] = [];
    private readonly nearbyLootsBuffer: Loot[] = [];
    private readonly enemiesToDespawn: Enemy[] = [];
    private readonly bulletsToDespawn: Bullet[] = [];
    private readonly lootsToDespawn: Loot[] = [];
    private readonly enemies: EnemyManager;
    private readonly bullets: BulletManager;
    private readonly loots: LootManager;
    private readonly player: Player;

    constructor(enemies: EnemyManager, bullets: BulletManager, loots: LootManager, player: Player) {
        this.enemies = enemies;
        this.bullets = bullets;
        this.loots = loots;
        this.player = player;
        this.enemyHash = new SpatialHash(100);
        this.lootHash = new SpatialHash(100);
    }

    public update(sliceIndex: number, totalSlices: number) {
        this.enemiesToDespawn.length = 0;
        this.bulletsToDespawn.length = 0;
        this.lootsToDespawn.length = 0;
        const activeEnemies = this.enemies.activeObjects;
        const activeBullets = this.bullets.activeObjects;
        const activeLoots = this.loots.activeObjects;

        this.enemyHash.updateMovedObjects(activeEnemies);
        this.lootHash.updateMovedObjects(activeLoots);

        for (let i = sliceIndex; i < activeBullets.length; i += totalSlices)
            this.checkBulletEnemyCollision(activeBullets[i]);

        if (this.checkPlayerCollisionWithEnemies())
            return;

        this.checkPlayerCollisionWithLoots();

        this.enemyHash.removeObjects(this.enemiesToDespawn);
        this.lootHash.removeObjects(this.lootsToDespawn);

        for (const enemy of this.enemiesToDespawn)
            this.enemies.despawn(enemy);
        for (const bullet of this.bulletsToDespawn)
            this.bullets.despawn(bullet);
        for (const loot of this.lootsToDespawn)
            this.loots.despawn(loot);
    }

    public reset(): void {
        this.enemyHash.clear();
    }

    private checkBulletEnemyCollision(bullet: Bullet) {
        this.enemyHash.getNearby(bullet.x, bullet.y, this.nearbyEnemyBuffer);

        for (const enemy of this.nearbyEnemyBuffer) {
            if (this.checkCollision(bullet, enemy)) {
                this.enemiesToDespawn.push(enemy);
                this.bulletsToDespawn.push(bullet);

                return;
            }
        }
    }

    private checkPlayerCollisionWithEnemies(): boolean {
        const px = this.player.x;
        const py = this.player.y;

        this.enemyHash.getNearby(px, py, this.nearbyEnemyBuffer);
        for (let i = 0; i < this.nearbyEnemyBuffer.length; i++) {
            const enemy = this.nearbyEnemyBuffer[i];
            if (this.checkCollision(this.player, enemy) && !this.enemiesToDespawn.includes(enemy)) {
                this.enemiesToDespawn.push(enemy);
                this.player.hit();
                return true;
            }
        }

        return false;
    }
    private checkPlayerCollisionWithLoots() {
        const px = this.player.x;
        const py = this.player.y;

        this.lootHash.getNearby(px, py, this.nearbyLootsBuffer);
        for (let i = 0; i < this.nearbyLootsBuffer.length; i++) {
            const loot = this.nearbyLootsBuffer[i];
            if (this.checkCollision(this.player, loot)) {
                this.player.assignWeapon(loot.weaponConfig);
                this.lootsToDespawn.push(loot);
            }
        }
    }

    private checkCollision(objA: { x: number, y: number, radius: number }, objB: { x: number, y: number, radius: number }): boolean {
        const dx = objA.x - objB.x;
        const dy = objA.y - objB.y;
        const squaredDistance = dx * dx + dy * dy;
        const radiusSum = (objA.radius + objB.radius);
        return squaredDistance < (radiusSum * radiusSum);
    }
}