import { Container, Graphics, Text, TextStyle } from 'pixi.js';
import { BasePanel } from './BasePanel';
import { ScreenUtils } from '../utils/Screen';

/**
 * InfoPanel class that extends BasePanel to manage an informational modal dialog with a toggle button.
 * 
 * This panel displays an info button in the top-right corner of the screen that, when clicked,
 * toggles the visibility of an InfoPanelModal and triggers a pause callback.
 * 
 * @extends BasePanel
 * 
 * @example
 * const infoPanel = new InfoPanel(() => {
 *   // Handle pause toggle
 * });
 * 
 * @class InfoPanel
 */
export class InfoPanel extends BasePanel {
    private readonly modal: InfoPanelModal;
    private readonly infoButton: Container;

    constructor(onTogglePause: () => void) {
        super();
        this.infoButton = this.createInfoButton();
        this.modal = new InfoPanelModal();

        const handleToggle = () => {
            this.modal.visible = !this.modal.visible;
            onTogglePause();
        };

        this.infoButton.on('pointerdown', (e) => { e.stopPropagation(); handleToggle(); });
        this.modal.on('pointerdown', (e) => { e.stopPropagation(); handleToggle(); });

        this.addChild(this.modal, this.infoButton);
        this.visible = true;
    }

    private createInfoButton() {
        const infoButton = new Container();
        const buttonBackground = new Graphics().circle(0, 0, 20).fill({ color: 0xffcc00 });
        const buttonText = new Text({ text: '!', style: { fill: '#000', fontWeight: 'bold' } });
        buttonText.anchor.set(0.5);

        infoButton.addChild(buttonBackground, buttonText);
        infoButton.eventMode = 'static';
        infoButton.cursor = 'pointer';
        infoButton.position.set(ScreenUtils.width - 30, 30);
        return infoButton;
    }

    public resize(width: number, height: number) {
        this.modal.resize(width, height);
        this.infoButton.position.set(width - 30, 30);
    }
}

class InfoPanelModal extends BasePanel {
    private readonly content: Text;

    constructor() {
        super();
        this.content = new Text({
            text: `PROTOTYPE INFO\n\n` +
                `Time to Build: ~6 Hours\n` +
                `Source: github.com/[YourUser]/[Project]\n\n` + //TODO add github url
                `Click to Resume`,
            style: new TextStyle({
                fill: '#ffffff',
                fontSize: 18,
                align: 'center',
                wordWrap: true,
                wordWrapWidth: 400
            })
        });
        this.content.anchor.set(0.5);
        this.content.position.set(ScreenUtils.width / 2, ScreenUtils.height / 2);

        this.addChild(this.content);
        this.visible = false;
        this.eventMode = 'static';
    }

    public resize(width: number, height: number) {
        this.drawBackground(width, height, 0.9);
        this.content.position.set(width / 2, height / 2);
    }
}