const path = require('path');
const fs = require('fs');
const url = require('url');
const { MIME_TYPES } = require('../config');
const logger = require('../middleware/logger');

const PUBLIC_DIR = path.join(__dirname, '../../public');

module.exports = (req, res) => {
    const parsedUrl = url.parse(req.url, true);
    let filePath = parsedUrl.pathname === '/' ? '/index.html' : parsedUrl.pathname;
    filePath = path.join(PUBLIC_DIR, filePath);
    
    // Security: prevent directory traversal
    if (!filePath.startsWith(PUBLIC_DIR)) {
        logger.warn(`Traversal attempt detected`, { path: filePath, ip: req.socket.remoteAddress });
        res.writeHead(403);
        res.end('Forbidden');
        return;
    }
    
    const ext = path.extname(filePath);
    const contentType = MIME_TYPES[ext] || 'application/octet-stream';
    
    fs.readFile(filePath, (err, data) => {
        if (err) {
            if (err.code === 'ENOENT') {
                res.writeHead(404);
                res.end('File not found');
            } else {
                logger.error('Static file error', { path: filePath, error: err.message });
                res.writeHead(500);
                res.end('Server error');
            }
            return;
        }
        
        res.writeHead(200, { 'Content-Type': contentType });
        res.end(data);
    });
};
