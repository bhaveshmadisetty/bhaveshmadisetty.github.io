import Phaser from 'phaser';
import { PLAYER_SPEED, GROUND_Y } from '../config/gameConfig.js';

export default class PlayerController {
  constructor(scene, x) {
    this.scene = scene;
    this.sprite = scene.physics.add.sprite(x, GROUND_Y - 30, 'player');
    this.sprite.setCollideWorldBounds(true);
    this.sprite.body.setSize(40, 60);

    this.keys = scene.input.keyboard.addKeys({
      left: Phaser.Input.Keyboard.KeyCodes.LEFT,
      right: Phaser.Input.Keyboard.KeyCodes.RIGHT,
      a: Phaser.Input.Keyboard.KeyCodes.A,
      d: Phaser.Input.Keyboard.KeyCodes.D
    });

    this.targetX = null;
    scene.input.on('pointerdown', (pointer) => {
      // Click-to-walk (DESIGN.md §14): walk to clicked world x
      if (pointer.event.target.tagName === 'CANVAS') {
        this.targetX = pointer.worldX;
      }
    });
  }

  update() {
    const { sprite, keys } = this;
    const left = keys.left.isDown || keys.a.isDown;
    const right = keys.right.isDown || keys.d.isDown;

    if (left || right) this.targetX = null;

    let vx = 0;
    if (left) vx = -PLAYER_SPEED;
    else if (right) vx = PLAYER_SPEED;
    else if (this.targetX !== null) {
      if (Math.abs(sprite.x - this.targetX) < 5) {
        this.targetX = null;
      } else {
        vx = sprite.x < this.targetX ? PLAYER_SPEED : -PLAYER_SPEED;
      }
    }

    sprite.setVelocityX(vx);
    if (vx !== 0) sprite.setFlipX(vx < 0);
  }
}
