import { OverlayPanel } from "./OverlayPanel";

/**
 * Represents the main menu panel for the Neon Pulse game.
 * Extends OverlayPanel to provide a specialized menu interface.
 * 
 * @class MainMenuPanel
 * @extends {OverlayPanel}
 */
export class MainMenuPanel extends OverlayPanel {
    constructor(onStart: () => void) {
        super("NEON PULSE", "START GAME", onStart);
    }
}