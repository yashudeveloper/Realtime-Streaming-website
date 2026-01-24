export class KeyboardShortcuts {
    constructor(player) {
        this.player = player;
        document.addEventListener('keydown', (e) => this.handle(e));
    }

    handle(e) {
        if (e.target.tagName === 'INPUT') return;
        const key = e.key.toLowerCase();
        
        switch (key) {
            case ' ':
            case 'k':
                e.preventDefault();
                this.player.togglePlay();
                break;
            case 'f':
                e.preventDefault();
                this.player.toggleFullscreen();
                break;
            case 'm':
                e.preventDefault();
                this.player.toggleMute();
                break;
            case 'p':
                e.preventDefault();
                this.player.togglePiP();
                break;
            case 'arrowleft':
            case 'j':
                e.preventDefault();
                this.player.skip(-10);
                break;
            case 'arrowright':
            case 'l':
                e.preventDefault();
                this.player.skip(10);
                break;
            case 'n':
                e.preventDefault();
                this.player.playNext();
                break;
            case 'b':
                e.preventDefault();
                this.player.playPrevious();
                break;
            case 'q':
                e.preventDefault();
                this.player.ui.togglePlaylist();
                break;
            case 'arrowup':
                e.preventDefault();
                this.player.setVolume(Math.min(1, this.player.video.volume + 0.1));
                break;
            case 'arrowdown':
                e.preventDefault();
                this.player.setVolume(Math.max(0, this.player.video.volume - 0.1));
                break;
            case '?':
                e.preventDefault();
                this.player.dom.shortcutsModal.classList.toggle('active');
                break;
            case 'escape':
                this.player.dom.shortcutsModal.classList.remove('active');
                break;
            default:
                if (key >= '0' && key <= '9') {
                    e.preventDefault();
                    this.player.seekToPercent(parseInt(key) * 10);
                }
        }
    }
}
