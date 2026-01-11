import type { BulletManager } from "../managers/BulletManager";
import { ChoasMode } from "../utils/ChaosMode";

export interface WeaponConfig {
    name: string;
    color: number;
    fireInterval: number;
    bulletsPerShot: number;
    spread: number;
    bulletSpeed: number;
    rotationOffset?: number;
}

/**
 * Configuration map of available weapons in the game.
 * 
 * Each weapon is defined by its unique key and contains the following properties:
 * - `name`: Display name of the weapon
 * - `color`: Hex color value for visual representation
 * - `fireInterval`: Time in milliseconds between shots
 * - `bulletsPerShot`: Number of bullets fired per shot
 * - `spread`: Angle in radians for bullet spread pattern (0 = no spread, Math.PI * 2 = full circle)
 * - `bulletSpeed`: Velocity of fired bullets in pixels per second
 * 
 * @constant
 * @type {Record<string, WeaponConfig>}
 */
export const WEAPONS: Record<string, WeaponConfig> = {
    PISTOL: { name: "Pistol", color: 0x00FF99, fireInterval: 200, bulletsPerShot: 1, spread: 0, bulletSpeed: 200 },
    SHOTGUN: { name: "Shotgun", color: 0xFF4444, fireInterval: 800, bulletsPerShot: 8, spread: Math.PI / 4, bulletSpeed: 180 },
    CIRCLE_NOVA: { name: "Nova", color: 0xFFFF00, fireInterval: 1000, bulletsPerShot: 36, spread: Math.PI * 2, bulletSpeed: 120 },
    LASER: { name: "Laser", color: 0xFF00FF, fireInterval: 100, bulletsPerShot: 1, spread: 0, bulletSpeed: 400 },
    MACHINE_GUN: { name: "Machine Gun", color: 0x00FFFF, fireInterval: 50, bulletsPerShot: 1, spread: 0.05, bulletSpeed: 220 },
    GATLING: { name: "Gatling", color: 0x9999FF, fireInterval: 30, bulletsPerShot: 1, spread: 0.1, bulletSpeed: 250 },
};

/**
 * Array of weapon configurations that can be dropped as loot.
 * These weapons are available for players to obtain during gameplay.
 * 
 * @const
 * @type {WeaponConfig[]}
 */
export const LOOTABLE_WEAPONS: WeaponConfig[] = [
    WEAPONS.SHOTGUN,
    WEAPONS.CIRCLE_NOVA,
    WEAPONS.LASER,
    WEAPONS.MACHINE_GUN,
    WEAPONS.GATLING,
];

/**
 * Represents a weapon that fires bullets at a configured rate and spread.
 * 
 * Manages firing logic including rate-of-fire limiting, bullet spread patterns,
 * and integration with the bullet manager system. Supports both single and
 * multi-bullet shot patterns with configurable spread angles.
 * 
 * @example
 * ```typescript
 * const weapon = new Weapon(weaponConfig, bulletManager);
 * weapon.tryFire(playerX, playerY, playerRotation);
 * ```
 */
export class Weapon {
    private readonly config: WeaponConfig;
    private readonly bulletManager: BulletManager;
    private lastFireTime: number = 0;

    constructor(config: WeaponConfig, bulletManager: BulletManager) {
        this.config = config;
        this.bulletManager = bulletManager;
    }

    public tryFire(x: number, y: number, rotation: number): boolean {
        const now = performance.now();
        const fireInterval = ChoasMode.isActive ? this.config.fireInterval / 100 : this.config.fireInterval;
        const timeSinceLastFire = now - this.lastFireTime;

        if (timeSinceLastFire >= fireInterval) {
            const shotsFired = Math.floor(timeSinceLastFire / fireInterval);
            for (let i = 0; i < shotsFired; i++)
                this.fire(x, y, rotation);

            this.lastFireTime = now;
            return true;
        }
        return false;
    }

    private fire(x: number, y: number, rotation: number) {
        const { bulletsPerShot, spread, bulletSpeed } = this.config;

        if (bulletsPerShot === 1) {
            const randomSpread = (Math.random() - 0.5) * this.config.spread;
            this.bulletManager.spawn(x, y, rotation + randomSpread, bulletSpeed);
        } else {
            const startAngle = rotation - spread / 2;
            const angleStep = bulletsPerShot > 1 ? spread / (bulletsPerShot - 1) : 0;

            for (let i = 0; i < bulletsPerShot; i++) {
                const angle = startAngle + (angleStep * i);
                this.bulletManager.spawn(x, y, angle, bulletSpeed);
            }
        }
    }
}