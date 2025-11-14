import { ModerationResult } from '../types';
/**
 * Content Moderation Service
 * Filters harmful, malicious, or inappropriate content from AI prompts
 */
export declare class ModerationService {
    private static instance;
    private readonly profanityList;
    private readonly maliciousPatterns;
    private readonly harmfulKeywords;
    private readonly sensitivePatterns;
    private constructor();
    static getInstance(): ModerationService;
    /**
     * Main moderation method - checks all content safety rules
     */
    moderate(content: string): ModerationResult;
    /**
     * Check for profanity
     */
    private checkProfanity;
    /**
     * Check for malicious code patterns
     */
    private checkMaliciousPatterns;
    /**
     * Check for harmful keywords
     */
    private checkHarmfulKeywords;
    /**
     * Check for sensitive data (API keys, credentials, etc.)
     */
    private checkSensitiveData;
    /**
     * Moderate code generation output
     */
    moderateGeneratedCode(code: string): ModerationResult;
    /**
     * Assert that content is allowed, throw error if not
     */
    assertAllowed(content: string): void;
}
export declare const moderationService: ModerationService;
export default moderationService;
//# sourceMappingURL=moderation.service.d.ts.map