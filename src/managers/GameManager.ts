import Phaser from 'phaser';

export default class GameManager {
    private score: number = 0;
    private highScore: number = 0;
    private level: number = 1;
    private xp: number = 0;
    private xpToNextLevel: number = 10;
    private scene: Phaser.Scene;

    constructor(scene: Phaser.Scene) {
        this.scene = scene;
        this.loadHighScore();
    }

    private loadHighScore() {
        const stored = localStorage.getItem('vector-drift-highscore');
        if (stored) {
            this.highScore = parseInt(stored, 10);
        }
    }

    private saveHighScore() {
        if (this.score > this.highScore) {
            this.highScore = this.score;
            localStorage.setItem('vector-drift-highscore', this.highScore.toString());
        }
    }

    addScore(amount: number) {
        this.score += amount;
        if (this.score > this.highScore) {
            this.saveHighScore();
        }
        // Update UI
        this.scene.events.emit('score-updated', this.score);
    }

    addXp(amount: number) {
        this.xp += amount;
        if (this.xp >= this.xpToNextLevel) {
            this.levelUp();
        }
        // Update UI
        this.scene.events.emit('xp-updated', this.xp, this.xpToNextLevel);
    }

    private levelUp() {
        this.level++;
        this.xp -= this.xpToNextLevel;
        this.xpToNextLevel = Math.floor(this.xpToNextLevel * 1.5);

        // Trigger Level Up Event
        this.scene.events.emit('level-up', this.level);
    }

    getScore() {
        return this.score;
    }

    getHighScore() {
        return this.highScore;
    }

    getLevel() {
        return this.level;
    }
}
