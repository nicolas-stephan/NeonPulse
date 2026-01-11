import { Container, FederatedPointerEvent, Graphics, Text, TextStyle, type TextStyleOptions } from 'pixi.js';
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
    private static readonly DEFAULT_TEXT_STYLE: Partial<TextStyleOptions> = {
        fill: '#ffffff',
        fontSize: 18,
        align: 'center',
        wordWrap: true,
        wordWrapWidth: 500
    };

    private readonly title: Text;
    private readonly content: Text;
    private readonly clickToResume: Text;

    constructor() {
        super();

        this.title = new Text({
            text: `PROTOTYPE INFO\n\nTime to Build: ~6 Hours`,
            style: new TextStyle(InfoPanelModal.DEFAULT_TEXT_STYLE)
        });
        this.content = new Text({
            text: `Source: github.com/nicolas-stephan/NeonPulse.git`,
            style: new TextStyle(InfoPanelModal.DEFAULT_TEXT_STYLE)
        });
        this.clickToResume = new Text({
            text: `Click to Resume`,
            style: new TextStyle(InfoPanelModal.DEFAULT_TEXT_STYLE)
        });

        this.content.cursor = 'pointer';
        this.title.anchor.set(0.5);
        this.content.anchor.set(0.5);
        this.clickToResume.anchor.set(0.5);
        this.title.position.set(ScreenUtils.width / 2, ScreenUtils.height / 2 - 50);
        this.content.position.set(ScreenUtils.width / 2, ScreenUtils.height / 2);
        this.clickToResume.position.set(ScreenUtils.width / 2, ScreenUtils.height / 2 + 50);

        this.addChild(this.title);
        this.addChild(this.content);
        this.addChild(this.clickToResume);
        this.visible = false;
        this.eventMode = 'static';

        this.content.on('mouseenter', this.onMouseEnter);
        this.content.on('mouseleave', this.onMouseLeave);
        this.content.on('pointerdown', this.goToGithub);
        this.content.eventMode = 'static';
    }

    public resize(width: number, height: number) {
        this.drawBackground(width, height, 0.9);
        this.title.position.set(ScreenUtils.width / 2, ScreenUtils.height / 2 - 50);
        this.content.position.set(ScreenUtils.width / 2, ScreenUtils.height / 2);
        this.clickToResume.position.set(ScreenUtils.width / 2, ScreenUtils.height / 2 + 50);
    }

    private onMouseEnter = () => {
        this.content.style.fill = '#0000ff'
    }

    private onMouseLeave = () => {
        this.content.style.fill = '#ffffff';
    }

    private goToGithub = (e: FederatedPointerEvent) => {
        e.stopPropagation();
        window.open('https://github.com/nicolas-stephan/NeonPulse.git');
    }
}