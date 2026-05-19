// Token Bucket Algorithm implementation (In-Memory for Stage 1)
// Handles bursts nicely up to a maximum bucket capacity.

class TokenBucket {
    constructor(capacity, refillRatePerSecond) {
        this.capacity = capacity;
        this.tokens = capacity; // Start with a full bucket
        this.refillRatePerSecond = refillRatePerSecond;
        this.lastRefillTimestamp = Date.now();
    }

    _refill() {
        const now = Date.now();
        const timePassedSeconds = (now - this.lastRefillTimestamp) / 1000;
        
        const tokensToAdd = timePassedSeconds * this.refillRatePerSecond;
        
        // Add new tokens, but never exceed the maximum capacity
        this.tokens = Math.min(this.capacity, this.tokens + tokensToAdd);
        this.lastRefillTimestamp = now;
    }

    tryConsume(tokensToConsume = 1) {
        this._refill(); // Always refill before checking if we can consume

        if (this.tokens >= tokensToConsume) {
            this.tokens -= tokensToConsume; // Consume tokens
            return true; // Request allowed
        }
        return false; // Not enough tokens, request blocked
    }
}

// In-Memory store for all clients based on their IP
const store = new Map();

/**
 * Validates request using Token Bucket
 * @param {string} ip - The client's IP address
 * @param {number} capacity - The max burst size
 * @param {number} refillRate - Tokens generated per second
 * @returns {boolean} True if allowed, False if strictly limited
 */
const rateLimitViaTokenBucket = (ip, capacity = 10, refillRate = 2) => {
    if (!store.has(ip)) {
        store.set(ip, new TokenBucket(capacity, refillRate));
    }
    
    const bucket = store.get(ip);
    return bucket.tryConsume(1);
};

module.exports = { rateLimitViaTokenBucket };
