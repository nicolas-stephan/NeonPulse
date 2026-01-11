import { describe, it, expect, vi, beforeEach } from 'vitest';
import { CollisionSystem } from '../core/CollisionSystem';

describe('CollisionSystem Functional Tests', () => {
    let mockEnemies: any;
    let mockBullets: any;
    let mockLoots: any;
    let mockPlayer: any;
    let system: CollisionSystem;

    beforeEach(() => {
        mockEnemies = { activeObjects: [], despawn: vi.fn() };
        mockBullets = { activeObjects: [], despawn: vi.fn() };
        mockLoots = { activeObjects: [], despawn: vi.fn() };
        mockPlayer = { x: 0, y: 0, radius: 10, hit: vi.fn(), assignWeapon: vi.fn() };

        system = new CollisionSystem(mockEnemies, mockBullets, mockLoots, mockPlayer);
    });

    describe('Bullet-Enemy Collisions', () => {
        it('should despawn both when overlapping', () => {
            const enemy = { x: 50, y: 50, radius: 10 };
            const bullet = { x: 55, y: 55, radius: 10 };

            mockEnemies.activeObjects.push(enemy);
            mockBullets.activeObjects.push(bullet);

            system.update(0, 1);

            expect(mockEnemies.despawn).toHaveBeenCalledWith(enemy);
            expect(mockBullets.despawn).toHaveBeenCalledWith(bullet);
        });

        it('should NOT despawn when just out of range', () => {
            const enemy = { x: 50, y: 50, radius: 10 };
            const bullet = { x: 71, y: 50, radius: 10 };

            mockEnemies.activeObjects.push(enemy);
            mockBullets.activeObjects.push(bullet);

            system.update(0, 1);

            expect(mockEnemies.despawn).not.toHaveBeenCalled();
            expect(mockBullets.despawn).not.toHaveBeenCalled();
        });

        it('should handle "The Border Problem" (adjacent cells)', () => {
            const enemy = { x: 95, y: 50, radius: 15 };
            const bullet = { x: 105, y: 50, radius: 15 };

            mockEnemies.activeObjects.push(enemy);
            mockBullets.activeObjects.push(bullet);

            system.update(0, 1);

            expect(mockEnemies.despawn).toHaveBeenCalled();
        });
    });

    describe('Player-Enemy Collisions', () => {
        it('should trigger player.hit() and despawn enemy', () => {
            const enemy = { x: 5, y: 5, radius: 10 };
            mockPlayer.x = 0;
            mockPlayer.y = 0;

            mockEnemies.activeObjects.push(enemy);

            system.update(0, 1);

            expect(mockPlayer.hit).toHaveBeenCalled();
            expect(mockEnemies.despawn).toHaveBeenCalledWith(enemy);
        });
    });

    describe('Loot System', () => {
        it('should assign weapon and despawn loot on contact', () => {
            const weaponConfig = { id: 'shotgun' };
            const loot = { x: 0, y: 0, radius: 20, weaponConfig };

            mockPlayer.x = 0;
            mockPlayer.y = 0;
            mockLoots.activeObjects.push(loot);

            system.update(0, 1);

            expect(mockPlayer.assignWeapon).toHaveBeenCalledWith(weaponConfig);
            expect(mockLoots.despawn).toHaveBeenCalledWith(loot);
        });
    });

    describe('Distributed Updates (Slicing)', () => {
        it('should only process the requested slice of bullets', () => {
            const b1 = { x: 10, y: 10, radius: 50 };
            const b2 = { x: 11, y: 11, radius: 50 };
            const enemy = { x: 10, y: 10, radius: 50 };

            mockBullets.activeObjects.push(b1, b2);
            mockEnemies.activeObjects.push(enemy);

            system.update(0, 2);
            expect(mockBullets.despawn).not.toHaveBeenCalledWith(b2);
            expect(mockBullets.despawn).toHaveBeenCalledWith(b1);

            mockBullets.despawn.mockClear();

            system.update(1, 2);
            expect(mockBullets.despawn).toHaveBeenCalledWith(b2);
        });
    });
});