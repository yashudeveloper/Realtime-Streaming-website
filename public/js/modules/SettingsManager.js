export class SettingsManager {
    constructor() {
        this.key = 'streamflow_settings';
        this.defaults = {
            volume: 1,
            isMuted: false,
            playbackRate: 1,
            theme: 'dark'
        };
        this.settings = this.load();
    }

    load() {
        const saved = localStorage.getItem(this.key);
        try {
            return saved ? { ...this.defaults, ...JSON.parse(saved) } : { ...this.defaults };
        } catch (e) {
            return { ...this.defaults };
        }
    }

    save(updates) {
        this.settings = { ...this.settings, ...updates };
        localStorage.setItem(this.key, JSON.stringify(this.settings));
    }

    get(key) {
        return this.settings[key];
    }
}
