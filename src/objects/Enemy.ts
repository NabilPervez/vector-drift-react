import Phaser from 'phaser';
import Player from './Player';

export default class Enemy extends Phaser.Physics.Arcade.Sprite {
    private target: Player | null = null;
    private speed: number = 100;
    private hp: number = 10;
    // private damage: number = 10; // Unused for now

    constructor(scene: Phaser.Scene, x: number, y: number) {
        super(scene, x, y, 'enemy');

        // Create texture if it doesn't exist
        if (!scene.textures.exists('enemy')) {
            const graphics = scene.make.graphics({ x: 0, y: 0 });
            graphics.lineStyle(2, 0xFF0055);
            graphics.strokeRect(0, 0, 24, 24);
            graphics.generateTexture('enemy', 24, 24);
        }

        this.setTexture('enemy');
    }

    spawn(x: number, y: number, target: Player, difficulty: number = 1) {
        this.enableBody(true, x, y, true, true);
        this.setActive(true);
        this.setVisible(true);
        this.target = target;

        // Scale stats
        this.hp = 10 * difficulty;
        this.speed = 100 + (difficulty * 10);
    }

    update(_time: number, _delta: number) {
        if (!this.active || !this.target) return;

        this.scene.physics.moveToObject(this, this.target, this.speed);

        // Rotate towards player
        const angle = Phaser.Math.Angle.Between(this.x, this.y, this.target.x, this.target.y);
        this.setRotation(angle);
    }

    takeDamage(amount: number) {
        this.hp -= amount;
        if (this.hp <= 0) {
            this.disableBody(true, true);
            // Drop XP orb logic here later
        }
    }
}
