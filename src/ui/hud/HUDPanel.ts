import { Text } from "pixi.js";
import { BasePanel } from "../BasePanel";
import { PerfMonitor } from "./PerfMonitor";
import { ChaosCountdown } from "./ChaosCountdown";
import { Config } from "../../Config";

/**
 * Represents the heads-up display (HUD) panel that shows game metrics and information.
 * 
 * Extends {@link BasePanel} to provide a UI panel containing the player's score, performance metrics,
 * and chaos countdown timer. All child elements are positioned during the resize operation.
 * 
 * @example
 * ```typescript
 * const hud = new HUDPanel();
 * hud.resize(800, 600);
 * hud.updateScore(1500);
 * hud.updatePerf(60, 45, 12);
 * ```
 */
export class HUDPanel extends BasePanel {
    public readonly scoreTxt: Text;
    public readonly perfMonitor: PerfMonitor;
    private readonly chaosCountdown: ChaosCountdown;

    constructor() {
        super();
        this.scoreTxt = new Text({ text: 'Score: 0', style: { fill: Config.MAIN_COLOR_STRING, fontSize: 16, fontWeight: 'bold' } });
        this.perfMonitor = new PerfMonitor();
        this.chaosCountdown = new ChaosCountdown();
        this.addChild(this.scoreTxt);
        this.addChild(this.perfMonitor);
        this.addChild(this.chaosCountdown);
        this.visible = true;
    }

    public resize(_: number, height: number) {
        this.scoreTxt.position.set(65, 22);
        this.perfMonitor.position.set(10, height - 55);
        this.chaosCountdown.position.set(30, 30);
    }

    public updateScore(score: number) {
        this.scoreTxt.text = `Score: ${score}`;
    }

    public updatePerf(fps: number, bullets: number, enemies: number) {
        this.perfMonitor.update(fps, bullets, enemies);
    }

    public update() {
        this.chaosCountdown.update();
    }
}