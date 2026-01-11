/**
 * Manages the chaos mode state for the application.
 * Provides functionality to toggle, enable, and disable chaos mode,
 * with support for callbacks when chaos mode is activated.
 */
export class ChoasMode {
    private static _chaosMode: boolean = false;

    public static get isActive(): boolean { return this._chaosMode; }

    public static onChaosModeEnabled?: () => void;

    public static toggle(): void {
        this._chaosMode = !this._chaosMode;
        if (this._chaosMode)
            this.onChaosModeEnabled?.();
    }

    public static enable(): void {
        this._chaosMode = true;
    }

    public static disable(): void {
        this._chaosMode = false;
    }
}