import Phaser from 'phaser';

export default class Player extends Phaser.Physics.Arcade.Sprite {
    private cursors!: Phaser.Types.Input.Keyboard.CursorKeys;
    private wasd!: {
        up: Phaser.Input.Keyboard.Key;
        down: Phaser.Input.Keyboard.Key;
        left: Phaser.Input.Keyboard.Key;
        right: Phaser.Input.Keyboard.Key;
    };
    private acceleration: number = 600;
    private drag: number = 400;
    private maxSpeed: number = 400;
    private lastFired: number = 0;
    private fireRate: number = 500;

    constructor(scene: Phaser.Scene, x: number, y: number) {
        super(scene, x, y, 'player'); // Texture key 'player' (we'll generate it)

        scene.add.existing(this);
        scene.physics.add.existing(this);

        // Physics setup
        this.setCollideWorldBounds(true);
        this.setDrag(this.drag);
        this.setMaxVelocity(this.maxSpeed);

        // Create a graphics texture for the player if it doesn't exist
        if (!scene.textures.exists('player')) {
            const graphics = scene.make.graphics({ x: 0, y: 0 });
            graphics.lineStyle(2, 0x00FFFF);
            graphics.fillStyle(0x000000);

            // Draw a simple ship shape (triangle)
            const path = new Phaser.Curves.Path(16, 0);
            path.lineTo(0, 32);
            path.lineTo(16, 24);
            path.lineTo(32, 32);
            path.lineTo(16, 0);

            path.draw(graphics);
            graphics.generateTexture('player', 32, 32);
        }

        this.setTexture('player');
        this.setOrigin(0.5, 0.5);

        // Input setup
        if (scene.input.keyboard) {
            this.cursors = scene.input.keyboard.createCursorKeys();
            this.wasd = scene.input.keyboard.addKeys({
                up: Phaser.Input.Keyboard.KeyCodes.W,
                down: Phaser.Input.Keyboard.KeyCodes.S,
                left: Phaser.Input.Keyboard.KeyCodes.A,
                right: Phaser.Input.Keyboard.KeyCodes.D
            }) as any;
        }
    }

    update(_time?: number, _delta?: number) {
        if (!this.active) return;

        this.handleMovement();
        this.handleRotation();
    }

    autoFire(enemies: Phaser.Physics.Arcade.Group, projectiles: Phaser.Physics.Arcade.Group, time: number) {
        if (time < this.lastFired + this.fireRate) return;

        let nearestEnemy: Phaser.Physics.Arcade.Sprite | null = null;
        let minDistance = Infinity;
        const range = 400;

        enemies.getChildren().forEach((child) => {
            const enemy = child as Phaser.Physics.Arcade.Sprite;
            if (!enemy.active) return;

            const distance = Phaser.Math.Distance.Between(this.x, this.y, enemy.x, enemy.y);
            if (distance < range && distance < minDistance) {
                minDistance = distance;
                nearestEnemy = enemy;
            }
        });

        if (nearestEnemy) {
            const enemy = nearestEnemy as Phaser.Physics.Arcade.Sprite;
            const projectile = projectiles.get(this.x, this.y);
            if (projectile) {
                const angle = Phaser.Math.Angle.Between(this.x, this.y, enemy.x, enemy.y);
                projectile.fire(this.x, this.y, angle);
                this.lastFired = time;
            }
        }
    }

    private handleMovement() {
        const up = this.cursors.up.isDown || this.wasd.up.isDown;
        const down = this.cursors.down.isDown || this.wasd.down.isDown;
        const left = this.cursors.left.isDown || this.wasd.left.isDown;
        const right = this.cursors.right.isDown || this.wasd.right.isDown;

        // Reset acceleration
        this.setAcceleration(0);

        if (up) {
            this.setAccelerationY(-this.acceleration);
        } else if (down) {
            this.setAccelerationY(this.acceleration);
        }

        if (left) {
            this.setAccelerationX(-this.acceleration);
        } else if (right) {
            this.setAccelerationX(this.acceleration);
        }
    }

    private handleRotation() {
        // Rotate towards velocity
        if (this.body && this.body.velocity.length() > 10) {
            const angle = Math.atan2(this.body.velocity.y, this.body.velocity.x);
            // Add 90 degrees (PI/2) because our sprite points up by default
            this.setRotation(angle + Math.PI / 2);
        }
    }
}
