"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.rateLimiter = exports.RateLimiter = void 0;
const logger_1 = require("./logger");
const config_1 = require("../config");
/**
 * Rate Limiter - Prevents abuse of AI API
 */
class RateLimiter {
    static instance;
    requests = new Map();
    constructor() {
        // Clean up old records every minute
        setInterval(() => this.cleanup(), 60000);
    }
    static getInstance() {
        if (!RateLimiter.instance) {
            RateLimiter.instance = new RateLimiter();
        }
        return RateLimiter.instance;
    }
    /**
     * Check if request is allowed under rate limit
     */
    isAllowed(identifier = 'global') {
        const rateLimit = config_1.config.get('rateLimit');
        const now = Date.now();
        const windowStart = now - rateLimit.windowMs;
        // Get or create request history for this identifier
        let requestHistory = this.requests.get(identifier) || [];
        // Filter out requests outside the current window
        requestHistory = requestHistory.filter((record) => record.timestamp > windowStart);
        // Count total requests in window
        const totalRequests = requestHistory.reduce((sum, record) => sum + record.count, 0);
        if (totalRequests >= rateLimit.maxRequests) {
            logger_1.logger.warn('Rate limit exceeded', {
                identifier,
                requests: totalRequests,
                limit: rateLimit.maxRequests,
            });
            return false;
        }
        return true;
    }
    /**
     * Record a request
     */
    recordRequest(identifier = 'global') {
        const now = Date.now();
        const requestHistory = this.requests.get(identifier) || [];
        requestHistory.push({
            timestamp: now,
            count: 1,
        });
        this.requests.set(identifier, requestHistory);
        logger_1.logger.debug('Request recorded', { identifier, total: requestHistory.length });
    }
    /**
     * Get remaining requests in current window
     */
    getRemaining(identifier = 'global') {
        const rateLimit = config_1.config.get('rateLimit');
        const now = Date.now();
        const windowStart = now - rateLimit.windowMs;
        const requestHistory = this.requests.get(identifier) || [];
        const recentRequests = requestHistory.filter((record) => record.timestamp > windowStart);
        const totalRequests = recentRequests.reduce((sum, record) => sum + record.count, 0);
        return Math.max(0, rateLimit.maxRequests - totalRequests);
    }
    /**
     * Get time until rate limit resets (in ms)
     */
    getResetTime(identifier = 'global') {
        const rateLimit = config_1.config.get('rateLimit');
        const requestHistory = this.requests.get(identifier) || [];
        if (requestHistory.length === 0) {
            return 0;
        }
        const oldestRequest = requestHistory[0];
        const resetTime = oldestRequest.timestamp + rateLimit.windowMs;
        return Math.max(0, resetTime - Date.now());
    }
    /**
     * Reset rate limit for an identifier
     */
    reset(identifier = 'global') {
        this.requests.delete(identifier);
        logger_1.logger.debug('Rate limit reset', { identifier });
    }
    /**
     * Clean up old request records
     */
    cleanup() {
        const rateLimit = config_1.config.get('rateLimit');
        const now = Date.now();
        const windowStart = now - rateLimit.windowMs;
        for (const [identifier, history] of this.requests.entries()) {
            const filtered = history.filter((record) => record.timestamp > windowStart);
            if (filtered.length === 0) {
                this.requests.delete(identifier);
            }
            else {
                this.requests.set(identifier, filtered);
            }
        }
        logger_1.logger.debug('Rate limiter cleanup completed', { activeIdentifiers: this.requests.size });
    }
    /**
     * Assert that request is allowed, throw error if not
     */
    assertAllowed(identifier = 'global') {
        if (!this.isAllowed(identifier)) {
            const resetTime = this.getResetTime(identifier);
            const resetSeconds = Math.ceil(resetTime / 1000);
            throw new Error(`Rate limit exceeded. Please try again in ${resetSeconds} seconds.`);
        }
    }
}
exports.RateLimiter = RateLimiter;
exports.rateLimiter = RateLimiter.getInstance();
exports.default = exports.rateLimiter;
//# sourceMappingURL=rate-limiter.js.map