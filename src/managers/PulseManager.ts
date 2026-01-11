import { Container, Graphics, ParticleContainer, type Renderer } from "pixi.js";
import { ObjectPool } from "../core/ObjectPool";
import { Pulse } from "../entities/Pulse";
import type { IUpdatable } from "../core/update/IUpdateable";

/**
 * Manages the lifecycle and rendering of pulse particles using object pooling.
 * 
 * Handles spawning, updating, and despawning of pulse particles with efficient
 * memory management through an object pool. Renders particles using a ParticleContainer
 * with additive blending for visual effects.
 * 
 * @implements {IUpdatable}
 * 
 * @example
 * ```typescript
 * const pulseManager = new PulseManager(container, renderer);
 * pulseManager.spawn(100, 100, 0xFF0000); // Spawn red pulse at (100, 100)
 * pulseManager.update(); // Update all active pulses
 * ```
 */
export class PulseManager implements IUpdatable {
    private readonly pool: ObjectPool<Pulse>;
    private readonly container: ParticleContainer;

    constructor(parent: Container, renderer: Renderer) {
        this.container = new ParticleContainer({
            blendMode: 'add',
            dynamicProperties: {
                position: true,
                color: true,
                vertex: true,
            }
        });
        parent.addChild(this.container);

        const g = new Graphics()
            .circle(0, 0, 50)
            .stroke({ width: 4, color: 0xFFFFFF });
        const texture = renderer.generateTexture(g);
        g.destroy();

        this.pool = new ObjectPool(() => {
            const pulse = new Pulse(texture);
            this.container.addParticle(pulse.view);
            return pulse;
        });
    }

    public spawn(x: number, y: number, color: number) {
        const pulse = this.pool.get();
        pulse.init(x, y, color);
    }

    public despawn(pulse: Pulse) {
        this.pool.release(pulse);
    }

    public update() {
        const active = this.pool.activeObjects;
        for (let i = active.length - 1; i >= 0; i--) {
            const pulse = active[i];
            pulse.update();
            if (!pulse.isAlive)
                this.despawn(pulse);
        }
    }

    public reset() {
        this.pool.releaseAll();
    }
}