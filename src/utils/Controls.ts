export type KeyState = Record<string, boolean>;

export const MovementKeyMap: Record<string, { x: number; y: number }> = {
    KeyW: { x: 0, y: -1 },
    ArrowUp: { x: 0, y: -1 },

    KeyS: { x: 0, y: 1 },
    ArrowDown: { x: 0, y: 1 },

    KeyA: { x: -1, y: 0 },
    ArrowLeft: { x: -1, y: 0 },

    KeyD: { x: 1, y: 0 },
    ArrowRight: { x: 1, y: 0 },
};

export function getMovementFromKeys(keys: KeyState) {
    let mx = 0;
    let my = 0;

    for (const code in MovementKeyMap) {
        if (keys[code]) {
            mx += MovementKeyMap[code].x;
            my += MovementKeyMap[code].y;
        }
    }

    if (mx !== 0 || my !== 0) {
        const len = Math.hypot(mx, my);
        mx /= len;
        my /= len;
    }

    return { x: mx, y: my };
}
