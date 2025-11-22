import Phaser from 'phaser';

export default class BootScene extends Phaser.Scene {
  constructor() {
    super('BootScene');
  }

  preload() {
    // Load assets here
    // For now, we'll use graphics, so no images needed yet.
    // We might load a font or sound later.
  }

  create() {
    this.scene.start('GameScene');
  }
}
