import { OverlayPanel } from "./OverlayPanel";

/**
 * Represents the game over screen panel that is displayed when the game ends.
 * Extends OverlayPanel to provide a consistent overlay interface.
 * 
 * @class
 * @extends {OverlayPanel}
 */
export class GameOverPanel extends OverlayPanel {
    constructor(onRestart: () => void) {
        super("GAME OVER", "TRY AGAIN", onRestart);
    }
}