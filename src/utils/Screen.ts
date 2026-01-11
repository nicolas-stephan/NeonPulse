/**
 * Utility class for screen and viewport-related operations.
 * Provides static methods and properties for accessing window dimensions,
 * calculating center coordinates, and checking boundary conditions.
 */
export class ScreenUtils {
    public static get width(): number { return window.innerWidth; }
    public static get height(): number { return window.innerHeight; }

    public static get center(): { x: number, y: number } {
        return { x: this.width / 2, y: this.height / 2 };
    }

    public static isOutOfBounds(x: number, y: number, buffer: number = 0): boolean {
        return (
            x < -buffer ||
            x > this.width + buffer ||
            y < -buffer ||
            y > this.height + buffer
        );
    }
}