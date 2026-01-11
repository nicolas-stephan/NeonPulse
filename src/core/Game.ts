import { Application, Container, Point, Ticker } from 'pixi.js';
import { Player } from '../entities/Player';
import { BulletManager } from '../managers/BulletManager';
import { EnemyManager } from '../managers/EnemyManager';
import { UIManager } from '../managers/UIManager';
import { ScreenUtils } from '../utils/Screen';
import { CollisionSystem } from './CollisionSystem';
import { ChoasMode } from '../utils/ChaosMode';
import { PulseManager } from '../managers/PulseManager';
import { CameraManager } from '../managers/CameraManager';
import { Time } from '../utils/Time';
import { LootManager } from '../managers/LootManager';
import type { Enemy } from '../entities/Enemy';
import type { IUpdatable } from './update/IUpdateable';
import { DistributedUpdateWrapper } from './update/DistributedUpdateWrapper';
import { Config } from '../Config';

const GameState = {
    MENU: 'MENU',
    PLAYING: 'PLAYING',
    GAMEOVER: 'GAMEOVER'
} as const;

type GameState = typeof GameState[keyof typeof GameState];

export class Game {
    private readonly app: Application;
    private readonly gameContainer: Container;
    private readonly uiContainer: Container;
    private readonly ui: UIManager;
    private readonly player: Player;
    private readonly camera: CameraManager;
    private readonly bullets: BulletManager;
    private readonly enemies: EnemyManager;
    private readonly pulses: PulseManager;
    private readonly loot: LootManager;
    private readonly collisionSystem: CollisionSystem;
    private readonly mousePose: Point;
    private readonly updateables: Array<IUpdatable>;

    private state: GameState = GameState.MENU;
    private score: number = 0;
    private isPaused: boolean = false;
    private lastWidth: number;
    private lastHeight: number;

    constructor(app: Application) {
        this.mousePose = new Point();
        this.app = app;
        this.gameContainer = new Container();
        this.uiContainer = new Container();

        this.ui = new UIManager(this.uiContainer, this.start, this.togglePause);

        this.app.stage.addChild(this.gameContainer, this.uiContainer);

        this.bullets = new BulletManager(this.gameContainer, this.app.renderer);
        this.player = new Player(this.gameContainer, this.mousePose, this.bullets);
        this.enemies = new EnemyManager(this.gameContainer, this.app.renderer, this.player);
        this.pulses = new PulseManager(this.gameContainer, this.app.renderer);
        this.loot = new LootManager(this.gameContainer, this.app.renderer);
        this.camera = new CameraManager(this.gameContainer);
        this.collisionSystem = new CollisionSystem(this.enemies, this.bullets, this.loot, this.player);

        this.updateables = [
            this.player,
            new DistributedUpdateWrapper(this.bullets, 4),
            this.enemies,
            this.pulses,
            this.loot,
            // this.camera,
            new DistributedUpdateWrapper(this.collisionSystem, 4)
        ];

        this.player.onDeath = this.gameOver;
        this.enemies.onKilled = this.onEnemyKilled;

        this.app.ticker.add(this.update);
        this.setupResizing();
        this.ui.showMenu();
        this.lastWidth = ScreenUtils.width;
        this.lastHeight = ScreenUtils.height;
    }

    public togglePause = () => {
        this.isPaused = !this.isPaused;
    }

    private setupResizing() {
        window.addEventListener('resize', () => {
            const newW = ScreenUtils.width;
            const newH = ScreenUtils.height;

            const deltaX = (newW - this.lastWidth) / 2;
            const deltaY = (newH - this.lastHeight) / 2;

            this.gameContainer.x += deltaX;
            this.gameContainer.y += deltaY;

            this.app.renderer.resize(newW, newH);
            this.ui.resize(newW, newH);

            this.lastWidth = newW;
            this.lastHeight = newH;
        });
    }

    private start = () => {
        ChoasMode.disable();
        this.score = 0;
        this.ui.hud.updateScore(0);
        Time.reset();

        for (const updatable of this.updateables)
            updatable.reset();

        this.player.assignWeapon(Config.PLAYER.DEFAULT_WEAPON_CONFIG);

        this.state = GameState.PLAYING;
        this.ui.showGame();
    }

    private update = (ticker: Ticker) => {
        if (this.state !== GameState.PLAYING || this.isPaused)
            return;

        Time.update(ticker);

        this.mousePose.set(this.app.renderer.events.pointer.clientX - this.gameContainer.x, this.app.renderer.events.pointer.clientY - this.gameContainer.y);
        for (const updatable of this.updateables)
            updatable.update();

        this.ui.hud.update();
        this.ui.hud.updatePerf(
            this.app.ticker.FPS,
            this.bullets.activeObjects.length,
            this.enemies.activeObjects.length
        );
    }

    private gameOver = () => {
        this.state = GameState.GAMEOVER;
        this.ui.showGameOver(this.score);
        ChoasMode.disable();
    }

    private onEnemyKilled = (enemy: Enemy) => {
        this.score += 1;
        this.pulses.spawn(enemy.x, enemy.y, Config.MAIN_COLOR);
        this.camera.addTrauma(0.05);
        this.ui.hud.updateScore(this.score);
        this.loot.trySpawn(enemy.x, enemy.y);
    }
}