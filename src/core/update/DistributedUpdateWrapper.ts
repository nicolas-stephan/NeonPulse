import type { IUpdatable } from "./IUpdateable";

/**
 * Represents an object that supports distributed updates across multiple slices.
 * 
 * @interface IDistributedUpdateable
 */
export interface IDistributedUpdateable {
    update(sliceIndex: number, totalSlices: number): void;
    reset(): void;
}

/**
 * Wraps an {@link IDistributedUpdateable} object to distribute its updates across multiple slices.
 * 
 * This class implements a round-robin approach to update distribution, cycling through slices
 * sequentially. Each call to {@link update} processes one slice and advances to the next.
 * 
 * @implements {IUpdatable}
 * 
 * @example
 * ```typescript
 * const wrapper = new DistributedUpdateWrapper(myUpdateable, 4);
 * wrapper.update(); // Updates slice 0
 * wrapper.update(); // Updates slice 1
 * wrapper.update(); // Updates slice 2
 * wrapper.update(); // Updates slice 3
 * wrapper.update(); // Updates slice 0 (cycles back)
 * ```
 */
export class DistributedUpdateWrapper implements IUpdatable {
    private readonly target: IDistributedUpdateable;
    private readonly totalSlices: number;

    private currentSlice = 0;

    constructor(target: IDistributedUpdateable, totalSlices: number) {
        this.target = target;
        this.totalSlices = totalSlices;
    }

    public update(): void {
        this.target.update(this.currentSlice, this.totalSlices);
        this.currentSlice = (this.currentSlice + 1) % this.totalSlices;
    }

    public reset(): void {
        this.currentSlice = 0;
        this.target.reset();
    }
}