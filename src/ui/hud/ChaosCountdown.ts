import { Container, Graphics, Text } from 'pixi.js';
import { ChoasMode } from '../../utils/ChaosMode';
import { Config } from '../../Config';
import { Time } from '../../utils/Time';

/**
 * A visual countdown timer displayed as an animated ring that shows time until Chaos Mode activation.
 * 
 * The countdown displays:
 * - A progress ring that fills as time approaches the chaos threshold
 * - A pulsing glow effect that intensifies as the countdown progresses
 * - A text display showing seconds remaining
 * - Dynamic color transitions from cyan → yellow → red based on progress
 * - A chaotic animated ring when Chaos Mode is active
 * 
 * @extends {Container}
 * 
 * @example
 * const countdown = new ChaosCountdown();
 * stage.addChild(countdown);
 * 
 * // In game loop:
 * countdown.update();
 */
export class ChaosCountdown extends Container {
    private static readonly RING_RADIUS: number = 20;

    private readonly ring: Graphics;
    private readonly pulseRing: Graphics;
    private readonly glow: Graphics;
    private readonly countdownTxt: Text;

    constructor() {
        super();

        this.glow = new Graphics();
        this.ring = new Graphics();
        this.pulseRing = new Graphics();
        this.countdownTxt = new Text({
            text: '?',
            style: { fontSize: 16, fill: Config.MAIN_COLOR_STRING, fontWeight: 'bold' }
        });

        this.addChild(this.glow);
        this.addChild(this.ring);
        this.addChild(this.pulseRing);
        this.addChild(this.countdownTxt);

        this.countdownTxt.anchor.set(0.5);
        this.drawRing();
    }

    public update() {
        if (ChoasMode.isActive) {
            this.drawChaosRing();
            return
        }

        const progress = Time.timeSinceStartup / Config.GAME.TIME_BEFORE_CHAOS;
        if (progress >= 1) {
            ChoasMode.toggle();
            this.countdownTxt.visible = false;
            return;
        }

        this.drawRing();
        this.updateCountdownText(progress);
        this.updateGlowEffect(progress);
    }

    private drawChaosRing() {
        const pulse = Math.sin(Date.now() / 120) * 0.3 + 0.7;
        this.glow.clear()
            .circle(0, 0, ChaosCountdown.RING_RADIUS + 8)
            .stroke({ color: 0xff4444, width: 2, alpha: 0.5 * pulse });

        this.ring.clear();
        this.ring.arc(0, 0, ChaosCountdown.RING_RADIUS, -Math.PI / 2, Math.PI * 3 / 2);
        this.ring.stroke({ color: 0xff4444, width: 4, alpha: 0.9 * pulse });

        this.pulseRing.clear();
        const pulseAngle = (Time.timeSinceStartup * 10) % (Math.PI * 2);
        this.pulseRing.arc(0, 0, ChaosCountdown.RING_RADIUS + 3 + pulse * 2, pulseAngle, pulseAngle + Math.PI / 4);
        this.pulseRing.stroke({ color: 0xff4444, width: 1.5, alpha: 0.6 * pulse });
    }

    private drawRing() {
        const progress = Time.timeSinceStartup / Config.GAME.TIME_BEFORE_CHAOS;
        const startAngle = -Math.PI / 2;
        const endAngle = startAngle + (Math.PI * 2 * progress);

        this.ring.clear();

        const ringColor = this.getProgressColor(progress);
        this.ring.arc(0, 0, ChaosCountdown.RING_RADIUS, startAngle, endAngle);
        this.ring.stroke({
            color: ringColor,
            width: 3,
            alpha: 0.9
        });

        const pulseAngle = (Time.timeSinceStartup * 10) % (Math.PI * 2);
        this.pulseRing.clear();
        this.pulseRing.arc(0, 0, ChaosCountdown.RING_RADIUS + 3, pulseAngle, pulseAngle + Math.PI / 4);
        this.pulseRing.stroke({
            color: ringColor,
            width: 1.5,
            alpha: Time.timeSinceStartup == 0 ? 0 : 0.5
        });
    }

    private updateCountdownText(progress: number) {
        const secondsRemaining = Math.ceil(Config.GAME.TIME_BEFORE_CHAOS * (1 - progress));
        this.countdownTxt.text = secondsRemaining.toString();
        this.countdownTxt.style.fill = this.getProgressColor(progress);
    }

    private updateGlowEffect(progress: number) {
        const pulseStrength = Math.sin(Date.now() / 150) * 0.3 + 0.7;
        const glowAlpha = (0.2 + progress * 0.8) * pulseStrength;

        this.glow.clear()
            .circle(0, 0, ChaosCountdown.RING_RADIUS + 8)
            .stroke({
                color: this.getProgressColor(progress),
                width: 1,
                alpha: glowAlpha
            });
    }

    private getProgressColor(progress: number): number {
        if (progress < 0.5)
            return Config.MAIN_COLOR;
        else if (progress < 0.85)
            return 0xffff00;
        else
            return 0xff4444;
    }
}
