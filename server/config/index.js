require('dotenv').config();

module.exports = {
    PORT: process.env.PORT || 4000,
    ALLOWED_ORIGINS: (process.env.ALLOWED_ORIGINS || '').split(',').filter(o => o),
    IS_DEV: process.env.NODE_ENV !== 'production',
    MIME_TYPES: {
        '.html': 'text/html',
        '.css': 'text/css',
        '.js': 'application/javascript',
        '.json': 'application/json',
        '.png': 'image/png',
        '.jpg': 'image/jpeg',
        '.svg': 'image/svg+xml',
        '.ico': 'image/x-icon'
    }
};
