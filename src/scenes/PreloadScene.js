import Phaser from 'phaser';
import { GAME_WIDTH, GAME_HEIGHT } from '../config/gameConfig.js';

// Generates placeholder textures so the skeleton runs with zero asset files.
// Real atlases (player.png/world.png) replace these in Week 2 (DESIGN.md §17).
export default class PreloadScene extends Phaser.Scene {
  constructor() {
    super('Preload');
  }

  create() {
    this.makePlayerTexture();
    this.makeRectTexture('interactable', 80, 80, 0xd4a017);
    this.makeRectTexture('ground-tile', 64, 80, 0x5c3f30);

    // Placeholder for the DD-mandala loader (DESIGN.md §10)
    const title = this.add
      .text(GAME_WIDTH / 2, GAME_HEIGHT / 2, 'BHAVESH / भवेश\nA PORTFOLIO IN FOUR ACTS', {
        fontFamily: 'VT323, monospace',
        fontSize: '42px',
        color: '#F2E3C6',
        align: 'center'
      })
      .setOrigin(0.5)
      .setAlpha(0);

    this.tweens.add({
      targets: title,
      alpha: 1,
      duration: 600,
      yoyo: true,
      hold: 1000,
      onComplete: () => {
        this.scene.start('World');
        this.scene.launch('UI');
      }
    });
  }

  makePlayerTexture() {
    const g = this.add.graphics();
    // Teal 90s shirt block (DESIGN.md §9 character bible — placeholder proportions)
    g.fillStyle(0x1f5e5b, 1);
    g.fillRect(0, 16, 40, 28);
    // Khaki pants
    g.fillStyle(0xa88a5c, 1);
    g.fillRect(0, 44, 40, 14);
    // Head
    g.fillStyle(0x8a5a3b, 1);
    g.fillRect(8, 0, 24, 16);
    // Headphones around neck — cream band
    g.fillStyle(0xfff6e2, 1);
    g.fillRect(6, 14, 28, 4);
    g.generateTexture('player', 40, 60);
    g.destroy();
  }

  makeRectTexture(key, w, h, color) {
    const g = this.add.graphics();
    g.fillStyle(color, 1);
    g.fillRect(0, 0, w, h);
    g.generateTexture(key, w, h);
    g.destroy();
  }
}
