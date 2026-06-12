// DOM ↔ Phaser bridge (DESIGN.md §14): iframes can't render in canvas,
// so modals live in #modal-root. Pauses WorldScene while open.
export default class ModalBridge {
  constructor(scene) {
    this.scene = scene;
    this.root = document.getElementById('modal-root');
    this.escHandler = (e) => {
      if (e.key === 'Escape') this.close();
    };
  }

  openYouTube(videoId, portrait = true) {
    this.open(
      `<iframe src="https://www.youtube-nocookie.com/embed/${videoId}?autoplay=1" allow="autoplay; encrypted-media" allowfullscreen></iframe>`,
      portrait
    );
  }

  openIframe(url) {
    this.open(`<iframe src="${url}" loading="lazy"></iframe>`, false);
  }

  open(innerHtml, portrait) {
    this.scene.scene.pause('World');
    this.root.innerHTML = `
      <div class="modal-frame${portrait ? ' portrait' : ''}">
        ${innerHtml}
        <button class="modal-close" aria-label="Close">✕</button>
      </div>`;
    this.root.hidden = false;
    this.root.querySelector('.modal-close').addEventListener('click', () => this.close());
    this.root.addEventListener('click', this.backdropHandler = (e) => {
      if (e.target === this.root) this.close();
    });
    document.addEventListener('keydown', this.escHandler);
  }

  close() {
    this.root.hidden = true;
    this.root.innerHTML = '';
    this.root.removeEventListener('click', this.backdropHandler);
    document.removeEventListener('keydown', this.escHandler);
    this.scene.scene.resume('World');
  }
}
