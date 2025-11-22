import Phaser from 'phaser';

export default class Projectile extends Phaser.Physics.Arcade.Sprite {
    private speed: number = 800;
    private lifespan: number = 1000;
    // private damage: number = 1; // Unused

    constructor(scene: Phaser.Scene, x: number, y: number) {
        super(scene, x, y, 'projectile');

        // Create texture if it doesn't exist
        if (!scene.textures.exists('projectile')) {
            const graphics = scene.make.graphics({ x: 0, y: 0 });
            graphics.fillStyle(0xFFFF00);
            graphics.fillCircle(4, 4, 4);
            graphics.generateTexture('projectile', 8, 8);
        }

        this.setTexture('projectile');
    }

    fire(x: number, y: number, angle: number) {
        this.enableBody(true, x, y, true, true);
        this.setActive(true);
        this.setVisible(true);

        this.setRotation(angle);
        this.scene.physics.velocityFromRotation(angle, this.speed, this.body!.velocity);

        this.lifespan = 1000; // Reset lifespan
    }

    update(_time: number, delta: number) {
        this.lifespan -= delta;

        if (this.lifespan <= 0) {
            this.disableBody(true, true);
        }
    }
}
