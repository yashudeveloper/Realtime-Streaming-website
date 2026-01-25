const url = require('url');
const logger = require('../middleware/logger');
const { proxyVideo } = require('../services/proxyService');

module.exports = async (req, res) => {
    const parsedUrl = url.parse(req.url, true);
    const videoUrl = parsedUrl.query.url;
    const clientIp = req.socket.remoteAddress;
    
    if (!videoUrl) {
        res.writeHead(400, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ error: 'Missing url parameter' }));
        return;
    }
    
    logger.info(`Proxying request`, { url: videoUrl, ip: clientIp });
    
    try {
        await proxyVideo(videoUrl, req, res);
    } catch (error) {
        logger.error('Proxy error', { message: error.message, url: videoUrl });
        if (!res.headersSent) {
            res.writeHead(500, { 'Content-Type': 'application/json' });
            res.end(JSON.stringify({ error: 'Internal server error while proxying' }));
        }
    }
};
