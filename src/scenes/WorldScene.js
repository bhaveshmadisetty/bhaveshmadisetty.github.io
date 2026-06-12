import Phaser from 'phaser';
import { WORLD_WIDTH, GAME_HEIGHT, GROUND_Y } from '../config/gameConfig.js';
import { ZONES, zoneAt } from '../config/zones.js';
import PlayerController from '../systems/PlayerController.js';
import InteractableObject from '../systems/InteractableObject.js';
import ModalBridge from '../systems/ModalBridge.js';

export default class WorldScene extends Phaser.Scene {
  constructor() {
    super('World');
  }

  create() {
    this.physics.world.setBounds(0, 0, WORLD_WIDTH, GAME_HEIGHT);
    this.cameras.main.setBounds(0, 0, WORLD_WIDTH, GAME_HEIGHT);

    this.buildPlaceholderParallax();
    this.buildGround();
    this.buildInteractables();

    this.player = new PlayerController(this, 200);
    this.cameras.main.startFollow(this.player.sprite, true, 0.1, 0.1);

    this.modal = new ModalBridge(this);
    this.currentZoneId = null;
  }

  buildPlaceholderParallax() {
    // Placeholder zone-colored sky panels until real parallax art (DESIGN.md §8).
    // Real version: TileSprite far layer (0.2) + Image mid (0.5) + near (1.0).
    ZONES.forEach((zone) => {
      const w = zone.xEnd - zone.xStart;
      const g = this.add.graphics().setScrollFactor(0.4);
      g.fillGradientStyle(zone.skyTop, zone.skyTop, zone.skyBottom, zone.skyBottom, 1);
      // 0.4 scrollFactor squeezes world x; scale positions to match
      g.fillRect(zone.xStart * 0.4 + 100, 0, w, GAME_HEIGHT);

      this.add
        .text(zone.xStart + w / 2, 200, `${zone.name}\n${zone.nameHindi}`, {
          fontFamily: 'VT323, monospace',
          fontSize: '48px',
          color: '#FFF6E2',
          align: 'center'
        })
        .setOrigin(0.5)
        .setAlpha(0.35);
    });
  }

  buildGround() {
    this.add.tileSprite(WORLD_WIDTH / 2, GROUND_Y + 40, WORLD_WIDTH, 80, 'ground-tile');
    const groundBody = this.add.rectangle(WORLD_WIDTH / 2, GROUND_Y + 40, WORLD_WIDTH, 80);
    this.physics.add.existing(groundBody, true);
  }

  buildInteractables() {
    // Placeholder interactables, one per zone (DESIGN.md §18 Day 5).
    // Zone 2 CRT opens a real YouTube modal once URLs are provided.
    const items = [
      { x: 1250, label: 'Cassette Deck (about)', action: () => {} },
      {
        x: 3750,
        label: 'CRT TV — watch a short',
        action: () => this.modal.openYouTube('dQw4w9WgXcQ') // TODO: real Padhle short ID
      },
      { x: 6250, label: 'The Painted Wall', action: () => {} },
      {
        x: 8750,
        label: 'STD Booth — WhatsApp Bhavesh',
        action: () =>
          window.open(
            'https://wa.me/910000000000?text=Hey%20Bhavesh%20%E2%80%94%20saw%20bhavesh.me.%20I%20run%20%5Bbrand%5D.%20Looking%20at%20shorts%20editing%20for%20our%20founder%20content.%20Got%20a%20sec%3F',
            '_blank'
          )
      }
    ];

    items.forEach(({ x, label, action }) => {
      const obj = new InteractableObject(this, x, GROUND_Y - 40, 'interactable', label);
      obj.activate = action;
    });
  }

  update() {
    this.player.update();

    const zone = zoneAt(this.player.sprite.x);
    if (zone.id !== this.currentZoneId) {
      this.currentZoneId = zone.id;
      this.game.events.emit('zone-changed', zone);
    }
  }
}
