import { Container } from "pixi.js";
import { Time } from "../utils/Time";
import type { IUpdatable } from "../core/update/IUpdateable";

/**
 * Manages camera shake effects based on trauma levels.
 * 
 * The camera shake uses a quadratic trauma decay system where visual disturbance
 * is proportional to trauma squared, creating a more natural feel as the effect
 * diminishes over time.
 * 
 * @implements {IUpdatable}
 * 
 * @example
 * ```typescript
 * const cameraManager = new CameraManager(containerElement);
 * cameraManager.addTrauma(0.5); // Add 50% trauma
 * // Trauma will decay automatically in update() calls
 * ```
 */
export class CameraManager implements IUpdatable {
    private static readonly MAX_SHAKE_OFFSET: number = 10; // pixels
    private static readonly MAX_SHAKE_ROTATION: number = 0.025; // radians

    private readonly targetContainer: Container

    private trauma: number = 0; // 0 to 1

    constructor(targetContainer: Container) {
        this.targetContainer = targetContainer;
    }

    public addTrauma(amount: number) {
        this.trauma = Math.min(this.trauma + amount, 1.0);
    }

    public update() {
        if (this.trauma <= 0) {
            this.targetContainer.position.set(0, 0);
            this.targetContainer.rotation = 0;
            return;
        }

        const shake = this.trauma * this.trauma;

        const offsetX = (Math.random() * 2 - 1) * CameraManager.MAX_SHAKE_OFFSET * shake;
        const offsetY = (Math.random() * 2 - 1) * CameraManager.MAX_SHAKE_OFFSET * shake;
        const rotation = (Math.random() * 2 - 1) * CameraManager.MAX_SHAKE_ROTATION * shake;

        this.targetContainer.x = offsetX;
        this.targetContainer.y = offsetY;
        this.targetContainer.rotation = rotation;

        this.trauma = Math.max(this.trauma - 50 * Time.deltaTime, 0);
    }

    public reset(): void {
    }
}