/**
 * A spatial hash data structure for efficient spatial queries of objects.
 * Divides 2D space into a grid of cells to enable fast lookup of nearby objects.
 * 
 * @template T - The type of objects to store. Must have a `view` property with `x` and `y` coordinates.
 * 
 * @example
 * ```typescript
 * interface Entity {
 *   view: { x: number; y: number };
 *   id: string;
 * }
 * 
 * const hash = new SpatialHash<Entity>(100);
 * hash.insert({ view: { x: 50, y: 75 }, id: "entity1" });
 * const nearby = hash.getNearby(55, 80);
 * ```
 */
export class SpatialHash<T extends { x: number, y: number }> {
    private readonly grid: Map<number, T[]> = new Map();
    private readonly objectToCellData = new Map<T, { cellKey: number, cellIndex: number }>();
    private readonly cellSizeInv: number;

    constructor(cellSize: number = 100) {
        this.cellSizeInv = 1 / cellSize;
    }

    public updateMovedObjects(objects: T[]): void {
        for (let i = 0, len = objects.length; i < len; i++) {
            const obj = objects[i];
            const newKey = this.getKey(obj.x, obj.y);
            const oldCellData = this.objectToCellData.get(obj);

            if (oldCellData?.cellKey === newKey)
                continue;

            if (oldCellData !== undefined)
                this.popAt(oldCellData.cellKey, oldCellData.cellIndex);

            let newCell = this.grid.get(newKey);
            if (!newCell) {
                newCell = [];
                this.grid.set(newKey, newCell);
            }
            newCell.push(obj);

            if (oldCellData) {
                oldCellData.cellKey = newKey;
                oldCellData.cellIndex = newCell.length - 1;
            } else {
                const newCellData = { cellKey: newKey, cellIndex: newCell.length - 1 };
                this.objectToCellData.set(obj, newCellData);
            }
        }
    }


    public removeObjects(objects: T[]): void {
        for (let i = 0, len = objects.length; i < len; i++) {
            const obj = objects[i];
            const cellData = this.objectToCellData.get(obj);
            if (cellData)
                this.popAt(cellData.cellKey, cellData.cellIndex);
            this.objectToCellData.delete(obj);
        }
    }

    public getNearby(x: number, y: number, results: T[]): void {
        results.length = 0;
        const cellX = Math.floor(x * this.cellSizeInv);
        const cellY = Math.floor(y * this.cellSizeInv);

        for (let dx = -1; dx <= 1; dx++) {
            for (let dy = -1; dy <= 1; dy++) {
                const key = this.getKeyFromCell(cellX, cellY);
                const cell = this.grid.get(key);
                if (!cell)
                    continue;
                for (let i = 0, len = cell.length; i < len; i++)
                    results.push(cell[i]);
            }
        }
    }

    public clear(): void {
        this.grid.clear();
        this.objectToCellData.clear();
    }

    private getKeyFromCell(cellX: number, cellY: number): number {
        return ((cellX & 0xFFFF) << 16) | (cellY & 0xFFFF);
    }

    private getKey(pixelX: number, pixelY: number): number {
        const cellX = Math.floor(pixelX * this.cellSizeInv);
        const cellY = Math.floor(pixelY * this.cellSizeInv);
        return this.getKeyFromCell(cellX, cellY)
    }

    private popAt(key: number, index: number) {
        const cell = this.grid.get(key);
        if (!cell)
            return;

        if (cell.length > 1) {
            cell[index] = cell[cell.length - 1];
            const obj = cell[index];
            const objData = this.objectToCellData.get(obj);
            if (objData)
                objData.cellIndex = index
        }
        cell.pop();
    }
}