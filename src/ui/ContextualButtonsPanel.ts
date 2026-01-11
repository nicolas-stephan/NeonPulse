import { Container, Graphics } from "pixi.js";
import { BasePanel } from "./BasePanel";
import { toggleFullscreen } from "../utils/Fullscreen";
import { InfoPanel } from "./InfoPanel";

/**
 * A panel that displays contextual buttons for UI interactions.
 * 
 * Extends {@link BasePanel} and manages a fullscreen button and an info panel.
 * The fullscreen button is positioned at the bottom-right corner and allows users
 * to toggle fullscreen mode for the application.
 * 
 * @class ContextualButtonsPanel
 * @extends BasePanel
 * 
 * @example
 * const panel = new ContextualButtonsPanel(() => console.log('Paused'));
 * panel.resize(window.innerWidth, window.innerHeight);
 */
export class ContextualButtonsPanel extends BasePanel {
    private readonly fullscreenBtn: Container;
    private readonly infoPanel: InfoPanel;

    constructor(onPause: () => void) {
        super();
        this.fullscreenBtn = this.createFullscreenButton();
        this.infoPanel = new InfoPanel(onPause);
        this.addChild(this.fullscreenBtn);
        this.addChild(this.infoPanel);
        this.visible = true;
    }

    public resize(width: number, height: number) {
        this.fullscreenBtn.position.set(width - 30, height - 30);
        this.infoPanel.resize(width, height);
    }

    private createFullscreenButton(): Container {
        const container = new Container();

        const bg = new Graphics()
            .circle(0, 0, 20)
            .fill({ color: 0xffffff, alpha: 0.2 });

        const icon = new Graphics()
            .rect(-8, -6, 16, 12)
            .stroke({ color: 0xffffff, width: 2 });

        container.addChild(bg, icon);

        container.eventMode = 'static';
        container.cursor = 'pointer';

        container.on('pointerdown', (e) => {
            e.stopPropagation();
            toggleFullscreen(document.body);
        });

        container.on('pointerover', () => bg.alpha = 0.5);
        container.on('pointerout', () => bg.alpha = 0.2);

        return container;
    }
}