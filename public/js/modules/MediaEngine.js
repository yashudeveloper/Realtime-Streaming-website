export class MediaEngine {
    constructor(player) {
        this.player = player;
        this.video = player.video;
        this.hls = null;
        this.dash = null;
    }

    async loadDirect(url) {
        this.destroy();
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
        this.destroy();
        if (this.video.canPlayType('application/vnd.apple.mpegurl')) {
            this.video.src = url;
            this.video.load();
        } else if (typeof Hls !== 'undefined') {
            this.hls = new Hls({
                maxBufferLength: 60,
                maxMaxBufferLength: 120,
                maxBufferSize: 60 * 1024 * 1024,
                maxBufferHole: 0.5,
            });
            this.hls.loadSource(url);
            this.hls.attachMedia(this.video);

            this.hls.on(Hls.Events.MANIFEST_PARSED, (event, data) => {
                const levels = this.hls.levels.map((level, index) => ({
                    index,
                    label: level.height ? `${level.height}p` : 'Unknown',
                    bitrate: level.bitrate
                }));
                this.player.onQualityLevelsAvailable(levels);
            });
        }
    }

    loadDASH(url) {
        this.destroy();
        if (typeof dashjs !== 'undefined') {
            this.dash = dashjs.MediaPlayer().create();
            this.dash.initialize(this.video, url, false);
            
            this.dash.on(dashjs.MediaPlayer.events.STREAM_INITIALIZED, () => {
                const bitrates = this.dash.getBitrateInfoListFor('video');
                const levels = bitrates.map((level, index) => ({
                    index,
                    label: level.height ? `${level.height}p` : `Level ${index}`,
                    bitrate: level.bitrate
                }));
                this.player.onQualityLevelsAvailable(levels);
            });
        }
    }

    setQuality(index) {
        if (this.hls) {
            this.hls.currentLevel = index;
        } else if (this.dash) {
            this.dash.setQualityFor('video', index);
        }
    }

    destroy() {
        if (this.hls) {
            this.hls.destroy();
            this.hls = null;
        }
        if (this.dash) {
            this.dash.reset();
            this.dash = null;
        }
    }
}
