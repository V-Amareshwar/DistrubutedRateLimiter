// Sliding Window Log Algorithm implementation (In-Memory for Stage 1)
// Ensures perfectly smooth allocation of requests within a rolling time window.

class SlidingWindowLog {
    constructor(windowSizeInSeconds, maximumRequests) {
        this.windowSizeMs = windowSizeInSeconds * 1000;
        this.maximumRequests = maximumRequests;
        this.requestTimestamps = []; // Array of timestamps as a log
    }

    tryConsume() {
        const now = Date.now();
        const windowStart = now - this.windowSizeMs;

        // Remove all timestamps that are older than our current sliding window boundary
        // Note: For high traffic, using arrays like this is inefficient (O(n) slice), 
        // but perfect for learning exactly how the Sliding Window works conceptually in Stage 1.
        this.requestTimestamps = this.requestTimestamps.filter(timestamp => timestamp > windowStart);

        // Check if the current timestamp count within the window exceeds the max allowed
        if (this.requestTimestamps.length < this.maximumRequests) {
            this.requestTimestamps.push(now); // Log the new request
            return true; // Request allowed
        }

        return false; // Limit exceeded, request blocked
    }
}

const store = new Map();

/**
 * Validates request using Sliding Window Log
 * @param {string} ip - Client's IP address
 * @param {number} windowSize - The time window size in seconds
 * @param {number} maxRequests - Max requests allowed in the time window
 * @returns {boolean} True if allowed, False if strictly limited
 */
const rateLimitViaSlidingWindow = (ip, windowSize = 60, maxRequests = 10) => {
    if (!store.has(ip)) {
        store.set(ip, new SlidingWindowLog(windowSize, maxRequests));
    }

    const window = store.get(ip);
    return window.tryConsume();
};

module.exports = { rateLimitViaSlidingWindow };
