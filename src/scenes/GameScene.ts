import Phaser from 'phaser';
import Player from '../objects/Player';
import Enemy from '../objects/Enemy';
import Projectile from '../objects/Projectile';
import ExperienceOrb from '../objects/ExperienceOrb';
import EnemySpawner from '../managers/EnemySpawner';
import GameManager from '../managers/GameManager';
import UpgradeManager, { type Upgrade } from '../managers/UpgradeManager';

export default class GameScene extends Phaser.Scene {
    private player!: Player;
    private projectiles!: Phaser.Physics.Arcade.Group;
    private orbs!: Phaser.Physics.Arcade.Group;
    private enemySpawner!: EnemySpawner;
    private gameManager!: GameManager;
    private upgradeManager!: UpgradeManager;

    constructor() {
        super('GameScene');
    }

    create() {
        // Set world bounds
        this.physics.world.setBounds(0, 0, 2000, 2000);

        // Create a simple background grid
        this.add.grid(1000, 1000, 2000, 2000, 50, 50, 0x050505, 1, 0x222222, 1);

        // Add some text to verify it's running
        this.add.text(100, 100, 'Vector Drift: Evolved', { color: '#00FFFF', fontSize: '24px' }).setScrollFactor(0);

        // Initialize Managers
        this.gameManager = new GameManager(this);
        this.upgradeManager = new UpgradeManager(this);

        // Create Projectiles Group
        this.projectiles = this.physics.add.group({
            classType: Projectile,
            maxSize: 100,
            runChildUpdate: true
        });

        // Create Orbs Group
        this.orbs = this.physics.add.group({
            classType: ExperienceOrb,
            maxSize: 200,
            runChildUpdate: true
        });

        // Create Player
        this.player = new Player(this, 1000, 1000);

        // Camera Setup
        this.cameras.main.startFollow(this.player);
        this.cameras.main.setBounds(0, 0, 2000, 2000);
        this.cameras.main.setZoom(1);

        // Add Bloom
        this.cameras.main.postFX.addBloom(0xffffff, 1, 1, 2, 1.2);

        // Create Enemy Spawner
        this.enemySpawner = new EnemySpawner(this, this.player);

        // Collisions
        this.physics.add.overlap(this.projectiles, this.enemySpawner.getGroup(), this.handleProjectileEnemyCollision, undefined, this);
        this.physics.add.overlap(this.player, this.enemySpawner.getGroup(), this.handlePlayerEnemyCollision, undefined, this);
        // this.physics.add.overlap(this.player, this.orbs, this.handlePlayerOrbCollision, undefined, this); // Handled manually in update

        // Events
        this.events.on('level-up', this.handleLevelUp, this);
        this.events.on('upgrade-selected', this.handleUpgradeSelected, this);
        this.events.on('score-updated', (score: number) => {
            const scoreEl = document.getElementById('score');
            if (scoreEl) scoreEl.innerText = `Score: ${score}`;
        });
        this.events.on('xp-updated', (_xp: number, _xpToNext: number) => {
            // Update XP bar if we had one, for now maybe just log or ignore
        });
    }

    update(time: number, delta: number) {
        if (this.player) {
            this.player.update(time, delta);
            this.player.autoFire(this.enemySpawner.getGroup(), this.projectiles, time);

            // Explicit Orb Mechanics
            const magnetRadius = 150;
            const collectRadius = 40; // Generous collection radius

            this.orbs.getChildren().forEach((child) => {
                const orb = child as ExperienceOrb;
                if (!orb.active) return;

                const dist = Phaser.Math.Distance.Between(this.player.x, this.player.y, orb.x, orb.y);

                if (dist < collectRadius) {
                    // Explicit collection
                    this.collectOrb(orb);
                } else if (dist < magnetRadius) {
                    // Magnetize
                    orb.magnetize(this.player);
                }
            });
        }
        this.enemySpawner.update(time, delta);
    }

    private collectOrb(orb: ExperienceOrb) {
        const value = orb.collect();
        this.gameManager.addXp(value);
        // Optional: Add floating text or sound here later
    }

    private handleProjectileEnemyCollision(obj1: any, obj2: any) {
        const projectile = obj1 as Projectile;
        const enemy = obj2 as Enemy;

        projectile.disableBody(true, true);
        enemy.takeDamage(10);

        if (!enemy.active) {
            this.spawnExplosion(enemy.x, enemy.y);
            this.spawnOrb(enemy.x, enemy.y);
            this.gameManager.addScore(10);
        }
    }

    private spawnExplosion(x: number, y: number) {
        this.add.particles(x, y, 'orb', {
            speed: { min: 50, max: 200 },
            angle: { min: 0, max: 360 },
            scale: { start: 0.5, end: 0 },
            blendMode: 'ADD',
            lifespan: 300,
            quantity: 10
        });
        // Auto destroy is not default for emitter, so we let it play and it will stop emitting
        // But we want to destroy the manager after it's done. 
        // Actually, createEmitter returns emitter. 
        // In Phaser 3.60+, this.add.particles returns a ParticleEmitter if config is passed.
        // We can set emitting: false after a short time or use explode().

        // Let's use the new syntax if possible or just fire and forget if it cleans up.
        // Actually, better to create one manager in create() and just emit here.
        // But for simplicity, let's create one-off for now or refactor.

        // Refactor: Create emitter in create()
    }

    private handlePlayerEnemyCollision(obj1: any, obj2: any) {
        const player = obj1 as Player;
        const enemy = obj2 as Enemy;

        console.log('Player hit!', player, enemy);
        this.gameOver();
    }



    private spawnOrb(x: number, y: number) {
        const orb = this.orbs.get(x, y);
        if (orb) {
            orb.spawn(x, y, 1);
        }
    }

    private handleLevelUp(level: number) {
        console.log('Level Up!', level);
        this.scene.pause();

        const levelEl = document.getElementById('level');
        if (levelEl) levelEl.innerText = `Level: ${level}`;

        const upgrades = this.upgradeManager.getRandomUpgrades(3);
        this.showUpgradeModal(upgrades);
    }

    private showUpgradeModal(upgrades: Upgrade[]) {
        const modal = document.getElementById('upgrade-modal');
        const container = document.getElementById('upgrade-container');

        if (modal && container) {
            container.innerHTML = ''; // Clear previous

            upgrades.forEach(upgrade => {
                const card = document.createElement('div');
                card.className = 'upgrade-card';
                card.innerHTML = `
                    <h3>${upgrade.name}</h3>
                    <p>${upgrade.description}</p>
                    <small>${upgrade.rarity}</small>
                `;
                card.onclick = () => {
                    this.upgradeManager.applyUpgrade(upgrade);
                };
                container.appendChild(card);
            });

            modal.classList.remove('hidden');
        }
    }

    private handleUpgradeSelected(upgrade: Upgrade) {
        console.log('Upgrade selected:', upgrade);
        const modal = document.getElementById('upgrade-modal');
        if (modal) {
            modal.classList.add('hidden');
        }
        this.scene.resume();
    }

    private gameOver() {
        this.physics.pause();
        this.player.setTint(0xff0000);

        const modal = document.getElementById('game-over-modal');
        const scoreEl = document.getElementById('final-score');
        const restartBtn = document.getElementById('restart-btn');

        if (modal && scoreEl && restartBtn) {
            scoreEl.innerHTML = `Final Score: ${this.gameManager.getScore()}<br>High Score: ${this.gameManager.getHighScore()}`;
            modal.classList.remove('hidden');

            restartBtn.onclick = () => {
                modal.classList.add('hidden');
                this.scene.restart();
                // Reset UI
                const scoreHud = document.getElementById('score');
                if (scoreHud) scoreHud.innerText = 'Score: 0';
                const levelHud = document.getElementById('level');
                if (levelHud) levelHud.innerText = 'Level: 1';
            };
        }
    }
}
