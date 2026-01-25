import { UIController } from './UIController.js';
import { BufferManager } from './BufferManager.js';
import { MediaEngine } from './MediaEngine.js';
import { KeyboardShortcuts } from './KeyboardShortcuts.js';
import { PlaylistManager } from './PlaylistManager.js';
import { SettingsManager } from './SettingsManager.js';
import { parseTimeInput } from './Utils.js';
import { getInstallPrompt, clearInstallPrompt } from '../main.js';

export class StreamFlowPlayer {
    constructor() {
        this.dom = {
            urlSection: document.getElementById('urlSection'),
            playerSection: document.getElementById('playerSection'),
            playerContainer: document.getElementById('playerContainer'),
            video: document.getElementById('videoPlayer'),
            urlInput: document.getElementById('videoUrl'),
            loadBtn: document.getElementById('loadBtn'),
            backBtn: document.getElementById('backBtn'),
            useProxyCheckbox: document.getElementById('useProxy'),
            loadingOverlay: document.getElementById('loadingOverlay'),
            playOverlay: document.getElementById('playOverlay'),
            errorOverlay: document.getElementById('errorOverlay'),
            errorText: document.getElementById('errorText'),
            bufferIndicator: document.getElementById('bufferIndicator'),
            controls: document.getElementById('controls'),
            playPauseBtn: document.getElementById('playPauseBtn'),
            bigPlayBtn: document.getElementById('bigPlayBtn'),
            skipBackBtn: document.getElementById('skipBackBtn'),
            skipForwardBtn: document.getElementById('skipForwardBtn'),
            muteBtn: document.getElementById('muteBtn'),
            volumeSlider: document.getElementById('volumeSlider'),
            volumeFill: document.getElementById('volumeFill'),
            fullscreenBtn: document.getElementById('fullscreenBtn'),
            pipBtn: document.getElementById('pipBtn'),
            speedBtn: document.getElementById('speedBtn'),
            speedMenu: document.getElementById('speedMenu'),
            speedValue: document.getElementById('speedValue'),
            retryBtn: document.getElementById('retryBtn'),
            progressContainer: document.getElementById('progressContainer'),
            progressBuffer: document.getElementById('progressBuffer'),
            progressPlayed: document.getElementById('progressPlayed'),
            progressThumb: document.getElementById('progressThumb'),
            progressTooltip: document.getElementById('progressTooltip'),
            currentTimeEl: document.getElementById('currentTime'),
            durationEl: document.getElementById('duration'),
            timeDisplay: document.getElementById('timeDisplay'),
            timeInputWrapper: document.getElementById('timeInputWrapper'),
            timeInput: document.getElementById('timeInput'),
            timeGoBtn: document.getElementById('timeGoBtn'),
            bufferPercent: document.getElementById('bufferPercent'),
            networkSpeed: document.getElementById('networkSpeed'),
            shortcutsModal: document.getElementById('shortcutsModal'),
            closeShortcuts: document.getElementById('closeShortcuts'),
            playlistToggleBtn: document.getElementById('playlistToggleBtn'),
            addToQueueBtn: document.getElementById('addToQueueBtn'),
            playlistPanel: document.getElementById('playlistPanel'),
            playlistItems: document.getElementById('playlistItems'),
            queueCount: document.getElementById('queueCount'),
            clearPlaylist: document.getElementById('clearPlaylist'),
            prevBtn: document.getElementById('prevBtn'),
            nextBtn: document.getElementById('nextBtn'),
            qualityBtn: document.getElementById('qualityBtn'),
            qualityValue: document.getElementById('qualityValue'),
            qualityMenu: document.getElementById('qualityMenu'),
            qualityContainer: document.querySelector('.quality-container'),
            installBtn: document.getElementById('installBtn')
        };

        this.video = this.dom.video;
        this.isPlaying = false;
        this.isFullscreen = false;
        this.maxWatchedPosition = 0;
        this.currentUrl = '';

        this.ui = new UIController(this);
        this.buffer = new BufferManager(this);
        this.media = new MediaEngine(this);
        this.shortcuts = new KeyboardShortcuts(this);
        this.playlist = new PlaylistManager();
        this.settings = new SettingsManager();

        this.init();
    }

    init() {
        this.bindEvents();
        this.setupVideoEvents();
        
        // Apply saved settings
        const volume = this.settings.get('volume');
        const isMuted = this.settings.get('isMuted');
        const playbackRate = this.settings.get('playbackRate');
        
        this.video.volume = volume;
        this.video.muted = isMuted;
        this.video.playbackRate = playbackRate;
        
        this.ui.updateVolumeUI(volume, isMuted);
        this.dom.speedValue.textContent = `${playbackRate}x`;
        
        this.dom.urlInput.focus();

        const params = new URLSearchParams(window.location.search);
        const videoUrl = params.get('url');
        if (videoUrl) {
            this.dom.urlInput.value = decodeURIComponent(videoUrl);
            this.loadVideo();
        }
    }

    bindEvents() {
        this.dom.loadBtn.addEventListener('click', () => this.loadVideo());
        this.dom.urlInput.addEventListener('keypress', (e) => e.key === 'Enter' && this.loadVideo());
        this.dom.backBtn.addEventListener('click', () => this.ui.showUrlSection());
        this.dom.retryBtn.addEventListener('click', () => this.loadVideo());
        this.dom.playPauseBtn.addEventListener('click', () => this.togglePlay());
        this.dom.bigPlayBtn.addEventListener('click', () => this.togglePlay());
        this.dom.skipBackBtn.addEventListener('click', () => this.skip(-10));
        this.dom.skipForwardBtn.addEventListener('click', () => this.skip(10));
        this.dom.muteBtn.addEventListener('click', () => this.toggleMute());
        this.dom.volumeSlider.addEventListener('input', (e) => this.setVolume(e.target.value));
        this.dom.progressContainer.addEventListener('click', (e) => this.seek(e));
        this.dom.progressContainer.addEventListener('mousemove', (e) => this.ui.updateTooltip(e));
        
        this.dom.fullscreenBtn.addEventListener('click', () => this.toggleFullscreen());
        this.dom.pipBtn.addEventListener('click', () => this.togglePiP());
        this.dom.timeDisplay.addEventListener('click', () => this.ui.showTimeInput());
        this.dom.timeGoBtn.addEventListener('click', () => this.jumpToInputTime());
        this.dom.timeInput.addEventListener('keypress', (e) => e.key === 'Enter' && this.jumpToInputTime());
        this.dom.timeInput.addEventListener('blur', () => setTimeout(() => this.ui.hideTimeInput(), 200));
        
        this.dom.speedBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            this.dom.speedMenu.classList.toggle('active');
        });

        document.querySelectorAll('.speed-option').forEach(opt => {
            opt.addEventListener('click', (e) => this.setPlaybackSpeed(parseFloat(e.target.dataset.speed)));
        });

        const customSpeedInput = document.getElementById('customSpeedInput');
        const customSpeedBtn = document.getElementById('customSpeedBtn');
        if (customSpeedBtn) {
            customSpeedBtn.addEventListener('click', (e) => {
                e.stopPropagation();
                this.setPlaybackSpeed(parseFloat(customSpeedInput.value));
            });
        }

        this.dom.nextBtn.addEventListener('click', () => this.playNext());
        this.dom.prevBtn.addEventListener('click', () => this.playPrevious());
        this.dom.playlistToggleBtn.addEventListener('click', () => this.ui.togglePlaylist());
        this.dom.qualityBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            this.ui.toggleQuality();
        });
        this.dom.addToQueueBtn.addEventListener('click', () => this.addToPlaylist());
        this.dom.clearPlaylist.addEventListener('click', () => this.playlist.clear());
        
        if (this.dom.installBtn) {
            this.dom.installBtn.addEventListener('click', async () => {
                const prompt = getInstallPrompt();
                if (prompt) {
                    prompt.prompt();
                    const { outcome } = await prompt.userChoice;
                    if (outcome === 'accepted') {
                        this.dom.installBtn.style.display = 'none';
                        clearInstallPrompt();
                    }
                }
            });
        }

        document.addEventListener('click', () => this.dom.speedMenu.classList.remove('active'));
        this.dom.closeShortcuts.addEventListener('click', () => this.dom.shortcutsModal.classList.remove('active'));
        this.dom.playerContainer.addEventListener('mousemove', () => this.ui.showControls());
        this.dom.playerContainer.addEventListener('mouseleave', () => this.ui.hideControls());
        this.video.addEventListener('click', () => this.togglePlay());
        this.video.addEventListener('dblclick', () => this.toggleFullscreen());
        document.addEventListener('fullscreenchange', () => this.onFullscreenChange());
    }

    setupVideoEvents() {
        this.video.addEventListener('loadstart', () => {
            this.maxWatchedPosition = 0;
            this.ui.showLoading();
            this.buffer.reset();
        });
        this.video.addEventListener('loadedmetadata', () => {
            this.dom.durationEl.textContent = this.dom.durationEl.textContent; // redundant but safe
            this.ui.hideLoading();
            this.buffer.start();
        });
        this.video.addEventListener('playing', () => {
            this.isPlaying = true;
            this.dom.playerContainer.classList.add('playing');
            this.dom.playerContainer.classList.remove('paused');
            this.ui.hideLoading();
        });
        this.video.addEventListener('pause', () => {
            this.isPlaying = false;
            this.dom.playerContainer.classList.remove('playing');
            this.dom.playerContainer.classList.add('paused');
        });
        this.video.addEventListener('timeupdate', () => {
            this.ui.updateProgress(this.video.currentTime, this.video.duration);
            if (this.video.currentTime > this.maxWatchedPosition) this.maxWatchedPosition = this.video.currentTime;
        });
        this.video.addEventListener('progress', () => this.buffer.updateVisualBar(this.video.duration, this.video.currentTime));
        this.video.addEventListener('error', (e) => this.handleError(e));
        this.video.addEventListener('volumechange', () => this.ui.updateVolumeUI(this.video.volume, this.video.muted));
        
        this.video.addEventListener('ended', () => {
            console.log('Video ended. Checking for next track...');
            this.playNext();
        });

        // Playlist events
        this.playlist.onQueueUpdate = (queue) => {
            this.ui.renderPlaylist(queue, this.playlist.currentIndex);
        };

        this.playlist.onTrackChange = (track, index) => {
            this.dom.urlInput.value = track.url;
            this.loadVideo();
            this.ui.renderPlaylist(this.playlist.getQueue(), index);
        };

        // Initial render
        this.ui.renderPlaylist(this.playlist.getQueue(), this.playlist.currentIndex);
    }

    loadVideo() {
        let url = this.dom.urlInput.value.trim();
        if (!url) return;
        if (this.dom.useProxyCheckbox?.checked) url = `${window.location.origin}/proxy?url=${encodeURIComponent(url)}`;
        this.currentUrl = url;
        this.ui.hideError();
        this.ui.showPlayerSection();
        this.ui.showLoading('Initializing stream...');
        
        if (url.includes('.m3u8')) this.media.loadHLS(url);
        else if (url.includes('.mpd')) this.media.loadDASH(url);
        else this.media.loadDirect(url);

        const newUrl = new URL(window.location.href);
        newUrl.searchParams.set('url', encodeURIComponent(url));
        window.history.replaceState({}, '', newUrl);
    }

    togglePlay() {
        this.video.paused ? this.video.play() : this.video.pause();
    }

    skip(seconds) {
        this.video.currentTime += seconds;
        this.ui.showSeekIndicator(seconds);
    }

    seek(e) {
        const rect = this.dom.progressContainer.getBoundingClientRect();
        const pos = (e.clientX - rect.left) / rect.width;
        this.video.currentTime = pos * this.video.duration;
    }

    seekToPercent(percent) {
        this.video.currentTime = (percent / 100) * this.video.duration;
    }

    jumpToInputTime() {
        const seconds = parseTimeInput(this.dom.timeInput.value.trim());
        if (seconds !== null) {
            this.video.currentTime = seconds;
            this.ui.hideTimeInput();
        }
    }

    toggleMute() {
        this.video.muted = !this.video.muted;
        this.settings.save({ isMuted: this.video.muted });
    }

    setVolume(val) {
        this.video.volume = val;
        this.video.muted = val == 0;
        this.settings.save({ volume: val, isMuted: this.video.muted });
    }

    setPlaybackSpeed(speed) {
        this.video.playbackRate = speed;
        this.dom.speedValue.textContent = `${speed}x`;
        this.settings.save({ playbackRate: speed });
    }

    toggleFullscreen() {
        if (!document.fullscreenElement) this.dom.playerContainer.requestFullscreen();
        else document.exitFullscreen();
    }

    onFullscreenChange() {
        this.isFullscreen = !!document.fullscreenElement;
        this.dom.playerContainer.classList.toggle('fullscreen', this.isFullscreen);
    }

    async togglePiP() {
        if (document.pictureInPictureElement) document.exitPictureInPicture();
        else this.video.requestPictureInPicture();
    }

    // Playlist Methods
    addToPlaylist() {
        const url = this.dom.urlInput.value.trim();
        if (!url) return;
        
        // Use a generic title or extract from URL
        let title = 'Direct Stream';
        try {
            const parsed = new URL(url);
            title = parsed.pathname.split('/').pop() || parsed.hostname;
        } catch (e) {}
        
        this.playlist.add(url, title);
    }

    playNext() {
        const track = this.playlist.next();
        if (!track) {
            this.isPlaying = false;
            this.dom.playerContainer.classList.remove('playing');
        }
    }

    playPrevious() {
        this.playlist.previous();
    }

    // Quality Selection Methods
    onQualityLevelsAvailable(levels) {
        this.availableQualities = levels;
        this.ui.renderQualityMenu(levels, -1); // Default to Auto
    }

    setQuality(index) {
        this.media.setQuality(index);
        const label = index === -1 ? 'Auto' : this.availableQualities.find(q => q.index === index)?.label || 'Auto';
        this.dom.qualityValue.textContent = label;
        this.ui.renderQualityMenu(this.availableQualities, index);
    }

    handleError(e) {
        const error = this.video.error;
        let message = 'Playback Error';
        let detail = 'An unexpected error occurred while trying to play the video.';
        
        if (error) {
            switch (error.code) {
                case MediaError.MEDIA_ERR_ABORTED:
                    message = 'Playback Aborted';
                    detail = 'The video playback was cancelled.';
                    break;
                case MediaError.MEDIA_ERR_NETWORK:
                    message = 'Network Error';
                    detail = 'Lost connection to the video server. Please check your internet.';
                    break;
                case MediaError.MEDIA_ERR_DECODE:
                    message = 'Decoding Error';
                    detail = 'The video format is not compatible with your browser.';
                    break;
                case MediaError.MEDIA_ERR_SRC_NOT_SUPPORTED:
                    const urlStr = this.currentUrl.toLowerCase();
                    if (urlStr.includes('googleusercontent.com') || urlStr.includes('googlevideo.com')) {
                        message = 'Expired Link';
                        detail = 'Google video links expire after a few hours. Please get a fresh URL.';
                    } else {
                        message = 'Source Not Accessible';
                        detail = 'The server blocked the request or the URL is invalid. Try turning on the proxy.';
                    }
                    break;
            }
        }
        
        this.ui.showError(message, detail);
    }
}
