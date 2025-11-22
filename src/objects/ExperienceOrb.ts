import Phaser from 'phaser';
import Player from './Player';

export default class ExperienceOrb extends Phaser.Physics.Arcade.Sprite {
    private value: number = 1;
    private target: Player | null = null;
    private speed: number = 600;

    constructor(scene: Phaser.Scene, x: number, y: number) {
        super(scene, x, y, 'orb');

        // Create texture if it doesn't exist
        if (!scene.textures.exists('orb')) {
            const graphics = scene.make.graphics({ x: 0, y: 0 });
            graphics.fillStyle(0xFFFF00);
            graphics.fillCircle(3, 3, 3);
            graphics.generateTexture('orb', 6, 6);
        }

        this.setTexture('orb');
    }

    spawn(x: number, y: number, value: number = 1) {
        this.enableBody(true, x, y, true, true);
        this.setActive(true);
        this.setVisible(true);
        this.value = value;
        this.target = null;
        this.setVelocity(0, 0);
    }

    collect() {
        this.disableBody(true, true);
        return this.value;
    }

    magnetize(player: Player) {
        this.target = player;
    }

    update(_time: number, _delta: number) {
        if (this.target && this.target.active) {
            this.scene.physics.moveToObject(this, this.target, this.speed);
        }
    }
}
