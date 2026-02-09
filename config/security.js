const helmet = require('helmet');

const securityConfig = (app) => {
    // Set security headers
    app.use(helmet({
        contentSecurityPolicy: {
            directives: {
                defaultSrc: ["'self'"],
                styleSrc: ["'self'", "'unsafe-inline'"],
                scriptSrc: ["'self'"],
                imgSrc: ["'self'", "data:", "https:", "http://localhost:5000"],
            },
        },
        hsts: {
            maxAge: 31536000,
            includeSubDomains: true,
            preload: true
        },
        crossOriginResourcePolicy: { policy: "cross-origin" }
    }));

    // Disable X-Powered-By header
    app.disable('x-powered-by');
};

module.exports = securityConfig;
