export class MediaEngine {
    constructor(player) {
        this.player = player;
        this.video = player.video;
    }

    async loadDirect(url) {
        this.video.pause();
        this.video.removeAttribute('src');
        this.video.load();
        this.video.preload = 'auto';
        
        if (url.includes('googleusercontent.com') || url.includes('googlevideo.com')) {
            this.video.removeAttribute('crossorigin');
        }
        
        this.video.src = url;
        this.video.load();
    }

    loadHLS(url) {
        if (this.video.canPlayType('application/vnd.apple.mpegurl')) {
            this.video.src = url;
            this.video.load();
        } else if (typeof Hls !== 'undefined') {
            const hls = new Hls({
                maxBufferLength: 60,
                maxMaxBufferLength: 120,
                maxBufferSize: 60 * 1024 * 1024,
                maxBufferHole: 0.5,
            });
            hls.loadSource(url);
            hls.attachMedia(this.video);
        }
    }

    loadDASH(url) {
        if (typeof dashjs !== 'undefined') {
            const player = dashjs.MediaPlayer().create();
            player.initialize(this.video, url, false);
        }
    }

    async checkRangeSupport(url) {
        try {
            const res = await fetch(url, { method: 'HEAD', mode: 'cors' });
            return res.headers.get('Accept-Ranges') === 'bytes';
        } catch (e) {
            return true;
        }
    }
}
