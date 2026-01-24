const { ALLOWED_ORIGINS, IS_DEV } = require('../config');
const logger = require('./logger');

module.exports = (req, res) => {
    const origin = req.headers.origin;
    if (ALLOWED_ORIGINS.length === 0 || ALLOWED_ORIGINS.includes(origin) || (IS_DEV && !origin)) {
        res.setHeader('Access-Control-Allow-Origin', origin || '*');
    } else {
        logger.warn(`Rejected unauthorized origin: ${origin}`);
        res.writeHead(403);
        res.end('Origin not allowed');
        return false;
    }

    res.setHeader('Access-Control-Allow-Methods', 'GET, HEAD, OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Range, Content-Type');
    res.setHeader('Access-Control-Expose-Headers', 'Content-Length, Content-Range, Accept-Ranges');
    
    return true;
};
