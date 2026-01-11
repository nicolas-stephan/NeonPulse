/**
 * Represents an object that can be updated and reset.
 * 
 * @interface IUpdatable
 * 
 * @method update - Performs an update operation on the object.
 * @method reset - Resets the object to its initial state.
 */
export interface IUpdatable {
    update(): void;
    reset(): void;
}