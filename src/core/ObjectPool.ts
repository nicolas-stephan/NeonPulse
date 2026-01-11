/**
 * Represents an object that can be pooled and reused.
 * Objects implementing this interface can be managed by an object pool
 * to reduce memory allocations and improve performance.
 */
export interface IPoolable {
    /**
     * Indicates whether this object is currently active and in use.
     */
    active: boolean;

    /**
     * The index of this object within the object pool.
     * Used for efficient pool management and tracking.
     */
    poolIndex: number;

    /**
     * Resets the object to its initial state for reuse.
     * Called when the object is returned to the pool.
     */
    reset(): void;
}

/**
 * Object pool for reusing instances of poolable objects.
 * 
 * Manages a collection of objects that can be reused to reduce garbage collection overhead.
 * Objects are moved between active and inactive pools based on their usage state.
 * 
 * @template T - The type of object to pool. Must implement IPoolable interface.
 * 
 * @example
 * ```typescript
 * const pool = new ObjectPool(() => new MyPoolableObject());
 * const obj = pool.get(); // Retrieve an object from the pool
 * // ... use the object ...
 * pool.release(obj); // Return the object to the pool
 * ```
 */
export class ObjectPool<T extends IPoolable> {
    private readonly factory: () => T;
    private readonly inactiveObjects: T[] = [];
    public readonly activeObjects: T[] = [];

    constructor(factory: () => T) {
        this.factory = factory;
    }

    public get(): T {
        let obj: T;
        if (this.inactiveObjects.length > 0)
            obj = this.inactiveObjects.pop()!;
        else
            obj = this.factory();

        obj.active = true;
        obj.poolIndex = this.activeObjects.length;
        this.activeObjects.push(obj);
        return obj;
    }

    public release(obj: T): void {
        if (!obj.active || obj.poolIndex === -1)
            return;

        obj.active = false;
        obj.reset();

        const index = obj.poolIndex;
        const last = this.activeObjects.pop()!;

        if (last !== obj) {
            this.activeObjects[index] = last;
            last.poolIndex = index;
        }

        obj.poolIndex = -1;
        this.inactiveObjects.push(obj);
    }

    public releaseAll(): void {
        for (const obj of this.activeObjects) {
            obj.active = false;
            obj.reset();
            obj.poolIndex = -1;
            this.inactiveObjects.push(obj);
        }
        this.activeObjects.length = 0;
    }
}