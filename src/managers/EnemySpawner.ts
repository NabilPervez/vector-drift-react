import Phaser from 'phaser';
import Enemy from '../objects/Enemy';
import Player from '../objects/Player';

export default class EnemySpawner {
    private scene: Phaser.Scene;
    private enemies: Phaser.Physics.Arcade.Group;
    private player: Player;
    private spawnTimer: number = 0;
    private spawnInterval: number = 1000; // ms

    constructor(scene: Phaser.Scene, player: Player) {
        this.scene = scene;
        this.player = player;

        this.enemies = scene.physics.add.group({
            classType: Enemy,
            maxSize: 50,
            runChildUpdate: true
        });
    }

    update(_time: number, delta: number) {
        this.spawnTimer += delta;

        if (this.spawnTimer >= this.spawnInterval) {
            this.spawnEnemy();
            this.spawnTimer = 0;
        }
    }

    private spawnEnemy() {
        const enemy = this.enemies.get();

        if (enemy) {
            // Calculate difficulty based on time or score (passed from scene ideally, but for now linear)
            // We can access scene.gameManager if we passed it, or just use a simple timer here
            // Let's assume difficulty increases every 30 seconds
            const difficulty = 1 + Math.floor(this.scene.time.now / 30000) * 0.5;

            // Spawn at random edge
            const edge = Phaser.Math.Between(0, 3);
            let x = 0, y = 0;
            const padding = 50;
            const bounds = this.scene.physics.world.bounds;

            switch (edge) {
                case 0: // Top
                    x = Phaser.Math.Between(bounds.x, bounds.width);
                    y = bounds.y - padding;
                    break;
                case 1: // Bottom
                    x = Phaser.Math.Between(bounds.x, bounds.width);
                    y = bounds.height + padding;
                    break;
                case 2: // Left
                    x = bounds.x - padding;
                    y = Phaser.Math.Between(bounds.y, bounds.height);
                    break;
                case 3: // Right
                    x = bounds.width + padding;
                    y = Phaser.Math.Between(bounds.y, bounds.height);
                    break;
            }

            enemy.spawn(x, y, this.player, difficulty);
        }
    }

    getGroup() {
        return this.enemies;
    }
}
