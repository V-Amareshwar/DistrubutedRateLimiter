// Express middleware bridging the gap between HTTP requests and our logic

const { rateLimitViaTokenBucket } = require('../rate-limiter/tokenBucket');
const { rateLimitViaSlidingWindow } = require('../rate-limiter/slidingWindow');

// Choose which algorithm to use. We can easily toggle this!
const ACTIVE_ALGORITHM = 'TOKEN_BUCKET'; // Options: 'TOKEN_BUCKET' or 'SLIDING_WINDOW'

const rateLimiterMiddleware = (req, res, next) => {
    // 1. Identify the client. In Stage 1, we normally use IP address. 
    // In Stage 3 (when we implement Auth), this will become user ID from a JWT.
    const clientIp = req.ip || req.connection.remoteAddress;

    let isAllowed = false;

    // 2. Route the check to the chosen algorithm
    if (ACTIVE_ALGORITHM === 'TOKEN_BUCKET') {
        // Allow up to 10 burst requests, refills at 2 per second
        isAllowed = rateLimitViaTokenBucket(clientIp, 10, 2); 
    } else if (ACTIVE_ALGORITHM === 'SLIDING_WINDOW') {
        // Allow strictly 15 requests spread across a rolling 60 seconds
        isAllowed = rateLimitViaSlidingWindow(clientIp, 60, 15);
    }
    
    // 3. Forward or block based on the algorithm's verdict
    if (isAllowed) {
        // The API Gateway will now hand this off to the targeted route
        next();
    } else {
        // Limit Exceeded: return a structured 429 Error
        console.warn(`[Gateway Protection] Blocked request from ${clientIp}. Rate Limit Exceeded.`);
        res.status(429).json({
            error: "Too Many Requests",
            message: "You have exceeded your request limit. Please try again later.",
            algorithmUsed: ACTIVE_ALGORITHM
        });
    }
};

module.exports = rateLimiterMiddleware;
