export class BufferManager {
    constructor(player) {
        this.player = player;
        this.video = player.video;
        this.dom = player.dom;
        
        this.bufferCheckInterval = null;
        this.targetBufferAhead = 60;
        this.historyBufferRatio = 0.10;
        
        this.lastBufferTime = 0;
        this.lastBufferedAmount = 0;
        this.networkSpeedSamples = [];
        this.maxSpeedSamples = 10;
    }

    start() {
        if (this.bufferCheckInterval) clearInterval(this.bufferCheckInterval);
        this.bufferCheckInterval = setInterval(() => this.manage(), 500);
    }

    stop() {
        if (this.bufferCheckInterval) {
            clearInterval(this.bufferCheckInterval);
            this.bufferCheckInterval = null;
        }
    }

    manage() {
        if (!this.video.duration || !this.video.src) return;
        
        const currentTime = this.video.currentTime;
        const duration = this.video.duration;
        const requiredHistoryBuffer = (this.player.maxWatchedPosition || 0) * this.historyBufferRatio;
        
        let bufferAhead = 0, bufferBehind = 0, totalBuffered = 0;
        for (let i = 0; i < this.video.buffered.length; i++) {
            const start = this.video.buffered.start(i);
            const end = this.video.buffered.end(i);
            totalBuffered += end - start;
            if (currentTime >= start && currentTime <= end) {
                bufferAhead = end - currentTime;
                bufferBehind = currentTime - start;
            }
        }
        
        const isFullyBuffered = totalBuffered >= duration - 0.5;
        const needsMoreBuffer = bufferAhead < this.targetBufferAhead && !isFullyBuffered;
        
        if (this.video.paused && needsMoreBuffer && !this.dom.loadingOverlay.classList.contains('active')) {
            this.dom.bufferIndicator.classList.add('active');
            this.encourage();
        } else {
            this.dom.bufferIndicator.classList.remove('active');
        }
        
        this.updateHealth(bufferAhead);
        this.updateSpeedStatus(totalBuffered, isFullyBuffered);
    }

    encourage() {
        if (this.video.preload !== 'auto') this.video.preload = 'auto';
    }

    updateHealth(ahead) {
        const bufferStat = document.getElementById('bufferStat');
        bufferStat.classList.remove('healthy', 'warning', 'critical');
        if (ahead >= 30) bufferStat.classList.add('healthy');
        else if (ahead >= 10) bufferStat.classList.add('warning');
        else bufferStat.classList.add('critical');
    }

    updateSpeedStatus(totalBuffered, isFullyBuffered) {
        const now = Date.now();
        if (this.lastBufferTime === 0) {
            this.lastBufferTime = now;
            this.lastBufferedAmount = totalBuffered;
            return;
        }

        const timeDelta = (now - this.lastBufferTime) / 1000;
        const bufferDelta = totalBuffered - this.lastBufferedAmount;

        if (timeDelta > 0.3) {
            if (bufferDelta > 0.1) {
                const estimatedBitrate = 5000000;
                const speedBps = (bufferDelta * (estimatedBitrate / 8)) / timeDelta;
                this.networkSpeedSamples.push(speedBps);
                if (this.networkSpeedSamples.length > this.maxSpeedSamples) this.networkSpeedSamples.shift();
                const avgSpeed = this.networkSpeedSamples.reduce((a, b) => a + b, 0) / this.networkSpeedSamples.length;
                this.displaySpeed(avgSpeed);
            } else if (timeDelta > 2) {
                if (isFullyBuffered) {
                    this.dom.networkSpeed.textContent = 'Complete';
                    this.dom.networkSpeed.style.color = 'var(--accent-primary)';
                } else {
                    this.dom.networkSpeed.textContent = 'Waiting...';
                    this.dom.networkSpeed.style.color = 'var(--text-tertiary)';
                }
            }
            this.lastBufferTime = now;
            this.lastBufferedAmount = totalBuffered;
        }
    }

    displaySpeed(bps) {
        this.dom.networkSpeed.style.color = '';
        if (bps >= 1000000) this.dom.networkSpeed.textContent = `${(bps / 1000000).toFixed(1)} MB/s`;
        else if (bps >= 1000) this.dom.networkSpeed.textContent = `${(bps / 1000).toFixed(0)} KB/s`;
        else this.dom.networkSpeed.textContent = `${Math.round(bps)} B/s`;
    }

    updateVisualBar(duration, currentTime) {
        if (!duration || this.video.buffered.length === 0) return;
        let start = currentTime, end = currentTime;
        for (let i = 0; i < this.video.buffered.length; i++) {
            if (currentTime >= this.video.buffered.start(i) && currentTime <= this.video.buffered.end(i)) {
                start = this.video.buffered.start(i);
                end = this.video.buffered.end(i);
                break;
            }
        }
        this.dom.progressBuffer.style.left = `${(start / duration) * 100}%`;
        this.dom.progressBuffer.style.width = `${((end - start) / duration) * 100}%`;
        this.dom.bufferPercent.textContent = `${Math.round(end - currentTime)}s ahead`;
    }

    reset() {
        this.lastBufferTime = 0;
        this.lastBufferedAmount = 0;
        this.networkSpeedSamples = [];
    }
}
