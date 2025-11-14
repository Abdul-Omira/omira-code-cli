/**
 * Rate Limiter - Prevents abuse of AI API
 */
export declare class RateLimiter {
    private static instance;
    private requests;
    private constructor();
    static getInstance(): RateLimiter;
    /**
     * Check if request is allowed under rate limit
     */
    isAllowed(identifier?: string): boolean;
    /**
     * Record a request
     */
    recordRequest(identifier?: string): void;
    /**
     * Get remaining requests in current window
     */
    getRemaining(identifier?: string): number;
    /**
     * Get time until rate limit resets (in ms)
     */
    getResetTime(identifier?: string): number;
    /**
     * Reset rate limit for an identifier
     */
    reset(identifier?: string): void;
    /**
     * Clean up old request records
     */
    private cleanup;
    /**
     * Assert that request is allowed, throw error if not
     */
    assertAllowed(identifier?: string): void;
}
export declare const rateLimiter: RateLimiter;
export default rateLimiter;
//# sourceMappingURL=rate-limiter.d.ts.map