import { Container } from 'pixi.js';
import { MainMenuPanel } from '../ui/MainMenuPanel';
import { GameOverPanel } from '../ui/GameOverPanel';
import { HUDPanel } from '../ui/hud/HUDPanel';
import { ContextualButtonsPanel } from '../ui/ContextualButtonsPanel';
import { ScreenUtils } from '../utils/Screen';

/**
 * Manages the UI panels and their visibility states for the game.
 * Handles the display and layout of the main menu, game over screen, HUD, and contextual buttons.
 * 
 * @example
 * ```typescript
 * const uiManager = new UIManager(container, onStart, onPause);
 * uiManager.showGame();
 * uiManager.resize(800, 600);
 * ```
 */
export class UIManager {
    public readonly mainMenu: MainMenuPanel;
    public readonly gameOver: GameOverPanel;
    public readonly hud: HUDPanel;
    public readonly contextualButtons: ContextualButtonsPanel;

    constructor(parent: Container, onStart: () => void, onPause: () => void) {
        this.mainMenu = new MainMenuPanel(onStart);
        this.gameOver = new GameOverPanel(onStart);
        this.hud = new HUDPanel();
        this.contextualButtons = new ContextualButtonsPanel(onPause);

        parent.addChild(this.mainMenu, this.gameOver, this.contextualButtons, this.hud);
        this.resize(ScreenUtils.width, ScreenUtils.height);
    }

    public resize(width: number, height: number) {
        this.mainMenu.resize(width, height);
        this.gameOver.resize(width, height);
        this.hud.resize(width, height);
        this.contextualButtons.resize(width, height);
    }

    public showMenu() {
        this.hideAll();
        this.mainMenu.visible = true;
    }

    public showGameOver(finalScore: number) {
        this.hideAll();
        this.gameOver.updateTitle(`SCORE: ${finalScore}`);
        this.gameOver.visible = true;
    }

    public showGame() {
        this.hideAll();
        this.hud.visible = true;
    }

    public hideAll() {
        this.mainMenu.visible = false;
        this.gameOver.visible = false;
    }
}