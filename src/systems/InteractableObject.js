import Phaser from 'phaser';

// Base interactable (DESIGN.md §14): hover scale, proximity tint pulse, click → activate().
export default class InteractableObject extends Phaser.GameObjects.Sprite {
  constructor(scene, x, y, texture, label) {
    super(scene, x, y, texture);
    scene.add.existing(this);
    this.setInteractive({ useHandCursor: true });

    this.label = scene.add
      .text(x, y - 70, label, {
        fontFamily: 'VT323, monospace',
        fontSize: '20px',
        color: '#FFF6E2',
        backgroundColor: '#1A1410',
        padding: { x: 8, y: 4 }
      })
      .setOrigin(0.5)
      .setAlpha(0);

    this.on('pointerover', () => {
      scene.tweens.add({ targets: this, scale: 1.1, duration: 120 });
      this.label.setAlpha(1);
    });
    this.on('pointerout', () => {
      scene.tweens.add({ targets: this, scale: 1, duration: 120 });
      this.label.setAlpha(0);
    });
    this.on('pointerdown', () => this.activate());
  }

  activate() {
    console.log(`Interactable activated: ${this.label.text}`);
  }
}
