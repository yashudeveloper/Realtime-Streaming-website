/**
 * StreamFlow Proxy Server
 * Bypasses CORS and hotlink restrictions for video streaming
 */

require('dotenv').config();
const http = require('http');
const https = require('https');
const url = require('url');
const path = require('path');
const fs = require('fs');

const PORT = process.env.PORT || 4000;
const ALLOWED_ORIGINS = (process.env.ALLOWED_ORIGINS || '').split(',').filter(o => o);
const IS_DEV = process.env.NODE_ENV !== 'production';

// Structured logging helper
const logger = {
    info: (msg, meta = {}) => console.log(`[${new Date().toISOString()}] INFO: ${msg}`, Object.keys(meta).length ? meta : ''),
    warn: (msg, meta = {}) => console.warn(`[${new Date().toISOString()}] WARN: ${msg}`, Object.keys(meta).length ? meta : ''),
    error: (msg, meta = {}) => console.error(`[${new Date().toISOString()}] ERROR: ${msg}`, Object.keys(meta).length ? meta : '')
};

// Basic in-memory rate limiting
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

// MIME types for serving static files
const MIME_TYPES = {
    '.html': 'text/html',
    '.css': 'text/css',
    '.js': 'application/javascript',
    '.json': 'application/json',
    '.png': 'image/png',
    '.jpg': 'image/jpeg',
    '.svg': 'image/svg+xml',
    '.ico': 'image/x-icon'
};

const server = http.createServer(async (req, res) => {
    const parsedUrl = url.parse(req.url, true);
    const pathname = parsedUrl.pathname;
    const clientIp = req.socket.remoteAddress;

    // Security: Basic Rate Limiting
    if (!rateLimit.check(clientIp)) {
        logger.warn(`Rate limit exceeded for IP: ${clientIp}`);
        res.writeHead(429, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ error: 'Too many requests, please try again later.' }));
        return;
    }
    
    // Security: Restricted CORS
    const origin = req.headers.origin;
    if (ALLOWED_ORIGINS.length === 0 || ALLOWED_ORIGINS.includes(origin) || (IS_DEV && !origin)) {
        res.setHeader('Access-Control-Allow-Origin', origin || '*');
    } else {
        logger.warn(`Rejected unauthorized origin: ${origin}`);
        res.writeHead(403);
        res.end('Origin not allowed');
        return;
    }

    res.setHeader('Access-Control-Allow-Methods', 'GET, HEAD, OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Range, Content-Type');
    res.setHeader('Access-Control-Expose-Headers', 'Content-Length, Content-Range, Accept-Ranges');
    
    // Handle preflight requests
    if (req.method === 'OPTIONS') {
        res.writeHead(200);
        res.end();
        return;
    }
    
    // Proxy endpoint: /proxy?url=VIDEO_URL
    if (pathname === '/proxy') {
        const videoUrl = parsedUrl.query.url;
        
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
        return;
    }
    
    // Serve static files
    let filePath = pathname === '/' ? '/index.html' : pathname;
    filePath = path.join(__dirname, filePath);
    
    // Security: prevent directory traversal
    if (!filePath.startsWith(__dirname)) {
        logger.warn(`Traversal attempt detected`, { path: filePath, ip: clientIp });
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
});

function proxyVideo(videoUrl, clientReq, clientRes) {
    return new Promise((resolve, reject) => {
        let parsedUrl;
        try {
            parsedUrl = new URL(videoUrl);
        } catch (e) {
            return reject(new Error('Invalid URL'));
        }

        const protocol = parsedUrl.protocol === 'https:' ? https : http;
        
        const headers = {
            'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
            'Accept': '*/*',
            'Accept-Encoding': 'identity',
            'Connection': 'keep-alive',
            'Referer': `${parsedUrl.protocol}//${parsedUrl.hostname}/`
        };
        
        if (clientReq.headers.range) {
            headers['Range'] = clientReq.headers.range;
        }
        
        const options = {
            hostname: parsedUrl.hostname,
            port: parsedUrl.port || (parsedUrl.protocol === 'https:' ? 443 : 80),
            path: parsedUrl.pathname + parsedUrl.search,
            method: 'GET',
            headers: headers,
            timeout: 30000
        };
        
        const proxyReq = protocol.request(options, (proxyRes) => {
            // Handle redirects
            if (proxyRes.statusCode >= 300 && proxyRes.statusCode < 400 && proxyRes.headers.location) {
                let redirectUrl = proxyRes.headers.location;
                if (redirectUrl.startsWith('/')) {
                    redirectUrl = `${parsedUrl.protocol}//${parsedUrl.hostname}${redirectUrl}`;
                }
                logger.info(`Following redirect`, { from: videoUrl, to: redirectUrl });
                proxyVideo(redirectUrl, clientReq, clientRes).then(resolve).catch(reject);
                return;
            }
            
            const responseHeaders = {
                'Content-Type': proxyRes.headers['content-type'] || 'video/mp4',
                'Accept-Ranges': 'bytes',
                'Cache-Control': 'no-cache'
            };
            
            if (proxyRes.headers['content-length']) responseHeaders['Content-Length'] = proxyRes.headers['content-length'];
            if (proxyRes.headers['content-range']) responseHeaders['Content-Range'] = proxyRes.headers['content-range'];
            
            if (!clientRes.headersSent) {
                clientRes.writeHead(proxyRes.statusCode, responseHeaders);
            }
            
            proxyRes.pipe(clientRes);
            
            proxyRes.on('end', resolve);
            proxyRes.on('error', (err) => {
                if (!clientRes.headersSent) reject(err);
                else resolve();
            });
        });
        
        proxyReq.on('timeout', () => {
            proxyReq.destroy();
            reject(new Error('Request timeout'));
        });
        
        proxyReq.on('error', reject);
        
        clientReq.on('close', () => proxyReq.destroy());
        clientRes.on('close', () => proxyReq.destroy());
        
        proxyReq.end();
    });
}

server.listen(PORT, () => {
    logger.info(`StreamFlow Proxy Server started on http://localhost:${PORT}`);
});
