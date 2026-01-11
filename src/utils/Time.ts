import type { Ticker } from "pixi.js";

/**
 * Manages time-related calculations and tracking for the application.
 * 
 * Provides utilities for tracking delta time between frames, total elapsed time since startup,
 * and supports time scaling for slow-motion or fast-forward effects.
 * 
 * @example
 * ```typescript
 * // Update time each frame
 * Time.update(ticker);
 * 
 * // Use delta time for frame-rate independent movement
 * position += velocity * Time.deltaTime;
 * 
 * // Slow down time to 50%
 * Time.scale = 0.5;
 * ```
 */
export class Time {
    private static _deltaTime: number = 0;
    private static _timeSinceStartup: number = 0;

    /**
     * The time scale multiplier used to adjust the speed of time-dependent calculations.
     * A value of 1.0 represents normal speed, while values less than 1.0 slow down time
     * and values greater than 1.0 speed up time.
     */
    public static scale: number = 1.0;

    /**
     * Gets the time elapsed since the last frame, in seconds.
     * @readonly
     * @returns The delta time value.
     */
    public static get deltaTime() { return this._deltaTime; }

    /**
     * Gets the elapsed time since the application startup in milliseconds.
     * @returns {number} The time in milliseconds since the application started.
     */
    public static get timeSinceStartup() { return this._timeSinceStartup; }

    public static update(ticker: Ticker) {
        this._deltaTime = ticker.elapsedMS / 1000 * this.scale;
        this._timeSinceStartup += this._deltaTime;
    }

    /**
     * Resets the time tracking variables to their initial state.
     * Sets delta time and time since startup to zero.
     */
    public static reset() {
        this._deltaTime = 0;
        this._timeSinceStartup = 0;
    }
}