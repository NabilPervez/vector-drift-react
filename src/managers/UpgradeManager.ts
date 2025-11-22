import Phaser from 'phaser';
import upgradesData from '../data/upgrades.json';

export interface Upgrade {
    id: string;
    name: string;
    description: string;
    type: string;
    rarity: string;
    statModifiers: any;
}

export default class UpgradeManager {
    private scene: Phaser.Scene;
    private upgrades: Upgrade[];

    constructor(scene: Phaser.Scene) {
        this.scene = scene;
        this.upgrades = upgradesData as Upgrade[];
    }

    getRandomUpgrades(count: number = 3): Upgrade[] {
        const shuffled = [...this.upgrades].sort(() => 0.5 - Math.random());
        return shuffled.slice(0, count);
    }

    applyUpgrade(upgrade: Upgrade) {
        console.log('Applying upgrade:', upgrade);
        // Apply stats to player/game manager
        // This will be implemented later when we connect everything
        this.scene.events.emit('upgrade-selected', upgrade);
    }
}
