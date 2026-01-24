const logger = require('./logger');

const rateLimit = {
    windowMs: 60 * 1000, // 1 minute
    maxRequests: 100,
    requests: new Map(),
    check: (ip) => {
        const now = Date.now();
        const userData = rateLimit.requests.get(ip) || { count: 0, startTime: now };
        
        if (now - userData.startTime > rateLimit.windowMs) {
            userData.count = 1;
            userData.startTime = now;
        } else {
            userData.count++;
        }
        
        rateLimit.requests.set(ip, userData);
        return userData.count <= rateLimit.maxRequests;
    }
};

module.exports = (req, res, next) => {
    const clientIp = req.socket.remoteAddress;
    if (!rateLimit.check(clientIp)) {
        logger.warn(`Rate limit exceeded for IP: ${clientIp}`);
        res.writeHead(429, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ error: 'Too many requests, please try again later.' }));
        return false;
    }
    return true;
};
