export class PlaylistManager {
    constructor() {
        this.queue = this.loadFromStorage();
        this.currentIndex = -1;
        this.onTrackChange = null;
        this.onQueueUpdate = null;
    }

    loadFromStorage() {
        const saved = localStorage.getItem('streamflow_queue');
        try {
            return saved ? JSON.parse(saved) : [];
        } catch (e) {
            return [];
        }
    }

    saveToStorage() {
        localStorage.setItem('streamflow_queue', JSON.stringify(this.queue));
    }

    add(url, title = 'Untitled Stream') {
        const item = { url, title, id: Date.now() + Math.random() };
        this.queue.push(item);
        this.saveToStorage();
        if (this.onQueueUpdate) this.onQueueUpdate(this.queue);
        return item;
    }

    remove(index) {
        if (index < 0 || index >= this.queue.length) return;
        
        this.queue.splice(index, 1);
        
        if (index === this.currentIndex) {
            this.currentIndex = -1;
        } else if (index < this.currentIndex) {
            this.currentIndex--;
        }
        
        this.saveToStorage();
        if (this.onQueueUpdate) this.onQueueUpdate(this.queue);
    }

    clear() {
        this.queue = [];
        this.currentIndex = -1;
        this.saveToStorage();
        if (this.onQueueUpdate) this.onQueueUpdate(this.queue);
    }

    next() {
        if (this.queue.length === 0) return null;
        this.currentIndex = (this.currentIndex + 1) % this.queue.length;
        const track = this.queue[this.currentIndex];
        if (this.onTrackChange) this.onTrackChange(track, this.currentIndex);
        return track;
    }

    previous() {
        if (this.queue.length === 0) return null;
        this.currentIndex = (this.currentIndex - 1 + this.queue.length) % this.queue.length;
        const track = this.queue[this.currentIndex];
        if (this.onTrackChange) this.onTrackChange(track, this.currentIndex);
        return track;
    }

    jumpTo(index) {
        if (index < 0 || index >= this.queue.length) return null;
        this.currentIndex = index;
        const track = this.queue[this.currentIndex];
        if (this.onTrackChange) this.onTrackChange(track, this.currentIndex);
        return track;
    }

    getCurrentTrack() {
        return this.currentIndex >= 0 ? this.queue[this.currentIndex] : null;
    }

    getQueue() {
        return [...this.queue];
    }
}
