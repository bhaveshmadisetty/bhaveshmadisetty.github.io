import Phaser from 'phaser';
import { GAME_WIDTH, GAME_HEIGHT } from './config/gameConfig.js';
import BootScene from './scenes/BootScene.js';
import PreloadScene from './scenes/PreloadScene.js';
import WorldScene from './scenes/WorldScene.js';
import UIScene from './scenes/UIScene.js';

// Mobile gate (DESIGN.md §14): below 900px or mobile UA, skip Phaser entirely.
const isMobile = window.innerWidth < 900 || /Mobi/i.test(navigator.userAgent);

if (isMobile) {
  document.getElementById('mobile-gate').hidden = false;
  document.getElementById('game-root').remove();
  document.getElementById('topbar').style.display = 'none';
} else {
  new Phaser.Game({
    type: Phaser.AUTO,
    parent: 'game-root',
    width: GAME_WIDTH,
    height: GAME_HEIGHT,
    pixelArt: true,
    backgroundColor: '#1A1410',
    physics: {
      default: 'arcade',
      arcade: { gravity: { y: 0 }, debug: false }
    },
    fps: { target: 60 },
    scale: {
      mode: Phaser.Scale.FIT,
      autoCenter: Phaser.Scale.CENTER_BOTH
    },
    scene: [BootScene, PreloadScene, WorldScene, UIScene]
  });
}
