export const formatTime = (seconds) => {
    if (isNaN(seconds) || !isFinite(seconds)) return '0:00';
    
    const h = Math.floor(seconds / 3600);
    const m = Math.floor((seconds % 3600) / 60);
    const s = Math.floor(seconds % 60);
    
    if (h > 0) {
        return `${h}:${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
    }
    return `${m}:${s.toString().padStart(2, '0')}`;
};

export const parseTimeInput = (input) => {
    // Support formats: "1:30", "1:30:00", "90", "1h30m", "90s"
    input = input.toLowerCase().trim();
    
    // Try HH:MM:SS or MM:SS format
    if (input.includes(':')) {
        const parts = input.split(':').map(p => parseInt(p) || 0);
        if (parts.length === 2) {
            // MM:SS
            return parts[0] * 60 + parts[1];
        } else if (parts.length === 3) {
            // HH:MM:SS
            return parts[0] * 3600 + parts[1] * 60 + parts[2];
        }
    }
    
    // Try human readable format: 1h30m, 90s, 1h, 30m
    let totalSeconds = 0;
    const hourMatch = input.match(/(\d+)\s*h/);
    const minMatch = input.match(/(\d+)\s*m/);
    const secMatch = input.match(/(\d+)\s*s/);
    
    if (hourMatch || minMatch || secMatch) {
        if (hourMatch) totalSeconds += parseInt(hourMatch[1]) * 3600;
        if (minMatch) totalSeconds += parseInt(minMatch[1]) * 60;
        if (secMatch) totalSeconds += parseInt(secMatch[1]);
        return totalSeconds;
    }
    
    // Try plain number (seconds)
    const num = parseInt(input);
    if (!isNaN(num)) {
        return num;
    }
    
    return null;
};
