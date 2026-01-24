const http = require('http');
const https = require('https');
const logger = require('../middleware/logger');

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

module.exports = { proxyVideo };
