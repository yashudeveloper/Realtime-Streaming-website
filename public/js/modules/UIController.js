import { formatTime } from './Utils.js';

export class UIController {
    constructor(player) {
        this.player = player;
        this.dom = player.dom;
        
        this.controlsTimeout = null;
        this.cursorTimeout = null;
    }

    updateProgress(currentTime, duration) {
        if (!duration) return;
        
        const progress = (currentTime / duration) * 100;
        this.dom.progressPlayed.style.width = `${progress}%`;
        this.dom.progressThumb.style.left = `${progress}%`;
        this.dom.currentTimeEl.textContent = formatTime(currentTime);
    }

    updateTooltip(e) {
        const rect = this.dom.progressContainer.getBoundingClientRect();
        const pos = (e.clientX - rect.left) / rect.width;
        const clampedPos = Math.max(0, Math.min(1, pos));
        const time = clampedPos * this.player.video.duration;
        
        this.dom.progressTooltip.textContent = formatTime(time);
        this.dom.progressTooltip.style.left = `${clampedPos * 100}%`;
    }

    showLoading(status = 'Buffering...') {
        this.dom.loadingOverlay.querySelector('.loading-text').textContent = status;
        this.dom.loadingOverlay.classList.add('active');
    }

    hideLoading() {
        this.dom.loadingOverlay.classList.remove('active');
    }

    showError(message = 'Unable to load video', detail = '') {
        this.hideLoading();
        this.dom.errorText.innerHTML = `<strong>${message}</strong>${detail ? `<br><small>${detail}</small>` : ''}`;
        this.dom.errorOverlay.classList.add('active');
    }

    hideError() {
        this.dom.errorOverlay.classList.remove('active');
    }

    showPlayerSection() {
        this.dom.urlSection.classList.add('hidden');
        this.dom.playerSection.classList.add('active');
    }

    showUrlSection() {
        this.dom.urlSection.classList.remove('hidden');
        this.dom.playerSection.classList.remove('active');
        this.dom.urlInput.focus();
    }

    showControls() {
        clearTimeout(this.controlsTimeout);
        clearTimeout(this.cursorTimeout);
        
        this.dom.playerContainer.classList.add('show-controls');
        this.dom.playerContainer.classList.remove('hide-cursor');
        
        if (this.player.isPlaying) {
            this.controlsTimeout = setTimeout(() => {
                this.dom.playerContainer.classList.remove('show-controls');
            }, 3000);
            
            if (this.player.isFullscreen) {
                this.cursorTimeout = setTimeout(() => {
                    this.dom.playerContainer.classList.add('hide-cursor');
                }, 3000);
            }
        }
    }

    hideControls() {
        if (this.player.isPlaying) {
            this.dom.playerContainer.classList.remove('show-controls');
        }
    }

    updateVolumeUI(volume, isMuted) {
        const container = this.dom.muteBtn.closest('.volume-container');
        
        this.dom.volumeSlider.value = volume;
        this.dom.volumeFill.style.width = `${volume * 100}%`;
        
        container.classList.remove('low', 'muted');
        if (volume === 0 || isMuted) {
            container.classList.add('muted');
        } else if (volume < 0.5) {
            container.classList.add('low');
        }
    }

    showSeekIndicator(seconds) {
        let indicator = document.querySelector(`.seek-indicator.${seconds < 0 ? 'left' : 'right'}`);
        if (!indicator) {
            indicator = document.createElement('div');
            indicator.className = `seek-indicator ${seconds < 0 ? 'left' : 'right'}`;
            this.dom.playerContainer.appendChild(indicator);
        }
        
        indicator.textContent = `${seconds > 0 ? '+' : ''}${seconds}s`;
        indicator.classList.remove('active');
        void indicator.offsetWidth;
        indicator.classList.add('active');
    }

    showTimeInput() {
        this.dom.timeDisplay.style.display = 'none';
        this.dom.timeInputWrapper.style.display = 'flex';
        this.dom.timeInput.value = '';
        this.dom.timeInput.placeholder = formatTime(this.player.video.currentTime);
        this.dom.timeInput.focus();
    }

    hideTimeInput() {
        this.dom.timeInputWrapper.style.display = 'none';
        this.dom.timeDisplay.style.display = '';
    }

    togglePlaylist() {
        this.dom.playlistPanel.classList.toggle('active');
        this.dom.playlistToggleBtn.classList.toggle('active');
    }

    toggleQuality() {
        this.dom.qualityMenu.classList.toggle('active');
    }

    renderQualityMenu(levels, currentLevelIndex) {
        if (!levels || levels.length === 0) {
            this.dom.qualityContainer.style.display = 'none';
            return;
        }

        this.dom.qualityContainer.style.display = 'block';
        
        const autoOption = `<button class="quality-option ${currentLevelIndex === -1 ? 'active' : ''}" data-index="-1">Auto</button>`;
        
        this.dom.qualityMenu.innerHTML = autoOption + levels.map(level => `
            <button class="quality-option ${level.index === currentLevelIndex ? 'active' : ''}" data-index="${level.index}">
                ${level.label}
            </button>
        `).reverse().join('');

        this.dom.qualityMenu.querySelectorAll('.quality-option').forEach(btn => {
            btn.addEventListener('click', () => {
                const index = parseInt(btn.dataset.index);
                this.player.setQuality(index);
                this.dom.qualityMenu.classList.remove('active');
            });
        });
    }

    renderPlaylist(queue, currentIndex) {
        this.dom.queueCount.textContent = `${queue.length} item${queue.length !== 1 ? 's' : ''}`;
        
        if (queue.length === 0) {
            this.dom.playlistItems.innerHTML = `
                <div class="empty-playlist">
                    <p>Your queue is empty</p>
                </div>
            `;
            return;
        }

        this.dom.playlistItems.innerHTML = queue.map((item, index) => `
            <div class="playlist-item ${index === currentIndex ? 'active' : ''}" data-index="${index}">
                <div class="item-index">${index + 1}</div>
                <div class="item-info">
                    <div class="item-title">${item.title}</div>
                    <div class="item-url">${item.url}</div>
                </div>
                <button class="remove-item" data-index="${index}" title="Remove from queue">
                    <svg viewBox="0 0 24 24" fill="none">
                        <path d="M18 6L6 18M6 6l12 12" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>
                    </svg>
                </button>
            </div>
        `).join('');

        // Bind remove buttons
        this.dom.playlistItems.querySelectorAll('.remove-item').forEach(btn => {
            btn.addEventListener('click', (e) => {
                e.stopPropagation();
                const index = parseInt(btn.dataset.index);
                this.player.playlist.remove(index);
            });
        });

        // Bind click on items to jump
        this.dom.playlistItems.querySelectorAll('.playlist-item').forEach(item => {
            item.addEventListener('click', () => {
                const index = parseInt(item.dataset.index);
                this.player.playlist.jumpTo(index);
            });
        });
    }

    showRangeWarning() {
        const warning = document.createElement('div');
        warning.className = 'range-warning';
        warning.innerHTML = `<span>⚠️ This video may not support seeking to unbuffered positions</span>`;
        warning.style.cssText = `
            position: absolute;
            top: 70px;
            right: 20px;
            padding: 10px 16px;
            background: rgba(255, 165, 0, 0.9);
            color: #000;
            border-radius: 8px;
            font-size: 0.85rem;
            z-index: 20;
            animation: slideInRight 0.3s ease, fadeOut 0.3s ease 4s forwards;
        `;
        
        this.dom.playerContainer.appendChild(warning);
        setTimeout(() => warning.remove(), 5000);
    }
}
