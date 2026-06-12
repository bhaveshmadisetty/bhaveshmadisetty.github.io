import Phaser from 'phaser';
import { GAME_WIDTH, GAME_HEIGHT } from '../config/gameConfig.js';

export default class UIScene extends Phaser.Scene {
  constructor() {
    super('UI');
  }

  create() {
    this.hint = this.add
      .text(GAME_WIDTH / 2, GAME_HEIGHT - 40, '← → or A/D to walk · click objects to interact', {
        fontFamily: 'VT323, monospace',
        fontSize: '22px',
        color: '#F2E3C6'
      })
      .setOrigin(0.5)
      .setScrollFactor(0)
      .setAlpha(0.7);

    this.time.delayedCall(6000, () => {
      this.tweens.add({ targets: this.hint, alpha: 0, duration: 1000 });
    });

    this.zoneToast = this.add
      .text(GAME_WIDTH / 2, 100, '', {
        fontFamily: 'VT323, monospace',
        fontSize: '36px',
        color: '#FFF6E2'
      })
      .setOrigin(0.5)
      .setScrollFactor(0)
      .setAlpha(0);

    this.game.events.on('zone-changed', (zone) => this.showZoneToast(zone));
  }

  showZoneToast(zone) {
    this.zoneToast.setText(`${zone.name} / ${zone.nameHindi}`);
    this.tweens.killTweensOf(this.zoneToast);
    this.zoneToast.setAlpha(0);
    this.tweens.add({
      targets: this.zoneToast,
      alpha: 1,
      duration: 400,
      hold: 1800,
      yoyo: true
    });
  }
}
