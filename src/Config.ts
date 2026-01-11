import { WEAPONS } from "./entities/Weapon";

export const Config = {
    MAIN_COLOR: 0x00FF99,
    MAIN_COLOR_STRING: "#00FF99",
    GAME: {
        TIME_BEFORE_CHAOS: 40, //seconds
    },
    PLAYER: {
        DEFAULT_WEAPON_CONFIG: WEAPONS.PISTOL,
        SPEED: 150, //pixels per second
    },
    ENEMY: {
        SPEED: 90, //pixels per second
        START_INTERVAL: 1.0, //seconds
        END_INTERVAL: 0.25, //seconds
        START_COUNT: 1, //enemies per spawn
        END_COUNT: 10, //enemies per spawn
        CHAOS: {
            SPAWN_INTERVAL: 0.01,
            SPAWN_COUNT: 20
        },
        COLOR: 0xFF4444
    },
    BULLET: {
        COLOR: 0xFFCC00
    },
    LOOT: {
        DROP_CHANCE: 0.2,
        CHAOS_DROP_CHANCE: 0.0005
    }
};