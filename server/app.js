const http = require('http');
const url = require('url');
const { PORT } = require('./config');
const logger = require('./middleware/logger');
const cors = require('./middleware/cors');
const rateLimit = require('./middleware/rateLimit');
const proxyController = require('./controllers/proxyController');
const staticController = require('./controllers/staticController');

const server = http.createServer(async (req, res) => {
    // 1. CORS Middleware
    if (!cors(req, res)) return;

    // 2. Preflight Handling
    if (req.method === 'OPTIONS') {
        res.writeHead(200);
        res.end();
        return;
    }

    // 3. Rate Limit Middleware
    if (!rateLimit(req, res)) return;

    // 4. Routing
    const parsedUrl = url.parse(req.url, true);
    if (parsedUrl.pathname === '/proxy') {
        proxyController(req, res);
    } else {
        staticController(req, res);
    }
});

server.listen(PORT, () => {
    logger.info(`StreamFlow Proxy Server started on http://localhost:${PORT}`);
});
