import { logger } from './logger';
import { config } from '../config';

interface RequestRecord {
  timestamp: number;
  count: number;
}

/**
 * Rate Limiter - Prevents abuse of AI API
 */
export class RateLimiter {
  private static instance: RateLimiter;
  private requests: Map<string, RequestRecord[]> = new Map();

  private constructor() {
    // Clean up old records every minute
    setInterval(() => this.cleanup(), 60000);
  }

  public static getInstance(): RateLimiter {
    if (!RateLimiter.instance) {
      RateLimiter.instance = new RateLimiter();
    }
    return RateLimiter.instance;
  }

  /**
   * Check if request is allowed under rate limit
   */
  public isAllowed(identifier: string = 'global'): boolean {
    const rateLimit = config.get('rateLimit');
    const now = Date.now();
    const windowStart = now - rateLimit.windowMs;

    // Get or create request history for this identifier
    let requestHistory = this.requests.get(identifier) || [];

    // Filter out requests outside the current window
    requestHistory = requestHistory.filter((record) => record.timestamp > windowStart);

    // Count total requests in window
    const totalRequests = requestHistory.reduce((sum, record) => sum + record.count, 0);

    if (totalRequests >= rateLimit.maxRequests) {
      logger.warn('Rate limit exceeded', {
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
  public recordRequest(identifier: string = 'global'): void {
    const now = Date.now();
    const requestHistory = this.requests.get(identifier) || [];

    requestHistory.push({
      timestamp: now,
      count: 1,
    });

    this.requests.set(identifier, requestHistory);
    logger.debug('Request recorded', { identifier, total: requestHistory.length });
  }

  /**
   * Get remaining requests in current window
   */
  public getRemaining(identifier: string = 'global'): number {
    const rateLimit = config.get('rateLimit');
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
  public getResetTime(identifier: string = 'global'): number {
    const rateLimit = config.get('rateLimit');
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
  public reset(identifier: string = 'global'): void {
    this.requests.delete(identifier);
    logger.debug('Rate limit reset', { identifier });
  }

  /**
   * Clean up old request records
   */
  private cleanup(): void {
    const rateLimit = config.get('rateLimit');
    const now = Date.now();
    const windowStart = now - rateLimit.windowMs;

    for (const [identifier, history] of this.requests.entries()) {
      const filtered = history.filter((record) => record.timestamp > windowStart);

      if (filtered.length === 0) {
        this.requests.delete(identifier);
      } else {
        this.requests.set(identifier, filtered);
      }
    }

    logger.debug('Rate limiter cleanup completed', { activeIdentifiers: this.requests.size });
  }

  /**
   * Assert that request is allowed, throw error if not
   */
  public assertAllowed(identifier: string = 'global'): void {
    if (!this.isAllowed(identifier)) {
      const resetTime = this.getResetTime(identifier);
      const resetSeconds = Math.ceil(resetTime / 1000);
      throw new Error(
        `Rate limit exceeded. Please try again in ${resetSeconds} seconds.`
      );
    }
  }
}

export const rateLimiter = RateLimiter.getInstance();
export default rateLimiter;
