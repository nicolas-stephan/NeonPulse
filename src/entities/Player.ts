import { Container, Graphics, Point } from 'pixi.js';
import { ScreenUtils } from '../utils/Screen';
import { Config } from '../Config';
import { Weapon, type WeaponConfig } from './Weapon';
import type { BulletManager } from '../managers/BulletManager';
import { Time } from '../utils/Time';
import { getMovementFromKeys } from '../utils/Controls';
import type { IUpdatable } from '../core/update/IUpdateable';

/**
 * Represents the player entity in the game.
 * 
 * Manages player movement, rotation towards mouse position, weapon firing,
 * and collision detection. Implements input handling through keyboard and mouse events.
 * 
 * @implements {IUpdatable}
 * 
 * @example
 * ```typescript
 * const player = new Player(gameContainer, mousePosition, bulletManager);
 * player.update(); // Call each frame
 * ```
 */
export class Player implements IUpdatable {
    private static readonly FORWARD_OFFSET = 23;

    private readonly mousePos: Point;
    private readonly bulletManager: BulletManager;

    private view: Container;
    private graphic: Graphics;
    private speed: number = Config.PLAYER.SPEED;
    private keys: Record<string, boolean> = {};
    private weapon: Weapon;
    private isMouseDown = false;

    public readonly firePosition: Point = new Point();

    public get x() { return this.view.x; }
    public get y() { return this.view.y; }
    public get radius() { return 5; }
    public onDeath?: () => void;

    constructor(parent: Container, mousePos: Point, bulletManager: BulletManager) {
        this.mousePos = mousePos;
        this.bulletManager = bulletManager;

        this.view = new Container();
        this.weapon = new Weapon(Config.PLAYER.DEFAULT_WEAPON_CONFIG, this.bulletManager);

        this.graphic = new Graphics()
            .poly([0, -15, 30, 0, 0, 15])
            .fill(Config.MAIN_COLOR);
        this.graphic.pivot.set(10, 0);

        this.view.addChild(this.graphic);
        this.view.position.set(ScreenUtils.width / 2, ScreenUtils.height / 2);
        parent.addChild(this.view);

        window.addEventListener('keydown', (e) => this.keys[e.code] = true);
        window.addEventListener('keyup', (e) => this.keys[e.code] = false);
        window.addEventListener('mousedown', () => this.isMouseDown = true);
        window.addEventListener('mouseup', () => this.isMouseDown = false);
    }

    public update(): void {
        const dx = this.mousePos.x - this.view.x;
        const dy = this.mousePos.y - this.view.y;
        this.view.rotation = Math.atan2(dy, dx);

        const { x: moveX, y: moveY } = getMovementFromKeys(this.keys);

        this.view.x += moveX * this.speed * Time.deltaTime;
        this.view.y += moveY * this.speed * Time.deltaTime;

        this.view.x = Math.max(20, Math.min(ScreenUtils.width - 20, this.view.x));
        this.view.y = Math.max(20, Math.min(ScreenUtils.height - 20, this.view.y));

        this.firePosition.set(
            this.view.x + Math.cos(this.view.rotation) * Player.FORWARD_OFFSET,
            this.view.y + Math.sin(this.view.rotation) * Player.FORWARD_OFFSET
        )

        if (this.isMouseDown)
            this.weapon?.tryFire(this.firePosition.x, this.firePosition.y, this.view.rotation);
    }

    public hit() {
        this.onDeath?.();
    }

    public assignWeapon(weaponConfig: WeaponConfig) {
        this.weapon = new Weapon(weaponConfig, this.bulletManager);
    }

    public reset() {
        this.view.position.set(ScreenUtils.width / 2, ScreenUtils.height / 2)
    }
}