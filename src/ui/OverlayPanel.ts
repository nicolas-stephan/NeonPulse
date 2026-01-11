import { Text } from "pixi.js";
import { BasePanel } from "./BasePanel";
import { Config } from "../Config";

/**
 * A panel component that displays an overlay with a title and an action button.
 * 
 * Extends {@link BasePanel} to provide a customizable overlay interface with centered
 * text elements. The title and button are positioned relative to the panel dimensions,
 * and the button is interactive with pointer events.
 * 
 * @example
 * ```typescript
 * const overlay = new OverlayPanel(
 *   'Confirm Action',
 *   'OK',
 *   () => console.log('Action confirmed')
 * );
 * overlay.resize(800, 600);
 * ```
 */
export class OverlayPanel extends BasePanel {
    private readonly titleText: Text;
    private readonly buttonText: Text;

    constructor(title: string, btnLabel: string, onAction: () => void) {
        super();
        this.titleText = new Text({ text: title, style: { fill: Config.MAIN_COLOR_STRING, fontSize: 60 } });
        this.buttonText = new Text({ text: btnLabel, style: { fill: '#ffffff', fontSize: 30 } });

        this.titleText.anchor.set(0.5);
        this.buttonText.anchor.set(0.5);

        this.buttonText.eventMode = 'static';
        this.buttonText.cursor = 'pointer';
        this.buttonText.on('pointerdown', onAction);

        this.addChild(this.titleText, this.buttonText);
    }

    public resize(w: number, h: number) {
        this.drawBackground(w, h);
        this.titleText.position.set(w / 2, h / 2 - 60);
        this.buttonText.position.set(w / 2, h / 2 + 40);
    }

    public updateTitle(text: string) {
        this.titleText.text = text;
    }
}