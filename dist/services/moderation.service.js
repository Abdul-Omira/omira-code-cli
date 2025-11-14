"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.moderationService = exports.ModerationService = void 0;
const types_1 = require("../types");
const logger_1 = require("../utils/logger");
/**
 * Content Moderation Service
 * Filters harmful, malicious, or inappropriate content from AI prompts
 */
class ModerationService {
    static instance;
    // Blocklists for harmful content
    profanityList = new Set([
        // Add common profanity patterns (keeping it minimal for production)
        'fuck', 'shit', 'damn', 'bitch', 'ass', 'bastard', 'crap',
    ]);
    maliciousPatterns = [
        // Command injection patterns
        /[;&|`$()]/g,
        /rm\s+-rf/gi,
        /eval\s*\(/gi,
        /exec\s*\(/gi,
        // Path traversal
        /\.\.[\/\\]/g,
        // SQL injection
        /(\bor\b|\band\b)\s+\d+\s*=\s*\d+/gi,
        /(union|select|insert|update|delete|drop)\s+(all|distinct|from|table|database)/gi,
        // XSS patterns
        /<script[^>]*>.*?<\/script>/gi,
        /javascript:/gi,
        /on\w+\s*=/gi,
        // Code obfuscation
        /\\x[0-9a-f]{2}/gi,
        /\\u[0-9a-f]{4}/gi,
        // Dangerous file operations
        /unlink\s*\(/gi,
        /file_get_contents/gi,
        /system\s*\(/gi,
        /shell_exec/gi,
    ];
    harmfulKeywords = new Set([
        'malware',
        'virus',
        'trojan',
        'ransomware',
        'keylogger',
        'rootkit',
        'exploit',
        'backdoor',
        'phishing',
        'ddos',
        'botnet',
        'cryptojacking',
    ]);
    sensitivePatterns = [
        // Credit card numbers
        /\b\d{4}[\s-]?\d{4}[\s-]?\d{4}[\s-]?\d{4}\b/g,
        // SSN
        /\b\d{3}-\d{2}-\d{4}\b/g,
        // API keys (generic patterns)
        /api[_-]?key[_-]?[:=]\s*['"][a-zA-Z0-9]{20,}['"]/gi,
        /bearer\s+[a-zA-Z0-9\-._~+/]+=*/gi,
        // Private keys
        /-----BEGIN\s+(RSA|PRIVATE)\s+KEY-----/gi,
        // AWS keys
        /AKIA[0-9A-Z]{16}/g,
    ];
    constructor() {
        logger_1.logger.debug('ModerationService initialized');
    }
    static getInstance() {
        if (!ModerationService.instance) {
            ModerationService.instance = new ModerationService();
        }
        return ModerationService.instance;
    }
    /**
     * Main moderation method - checks all content safety rules
     */
    moderate(content) {
        logger_1.logger.debug('Moderating content', { length: content.length });
        const flaggedContent = [];
        // Check for profanity
        const profanityResult = this.checkProfanity(content);
        if (!profanityResult.allowed) {
            flaggedContent.push(...(profanityResult.flaggedContent || []));
        }
        // Check for malicious patterns
        const maliciousResult = this.checkMaliciousPatterns(content);
        if (!maliciousResult.allowed) {
            return maliciousResult;
        }
        // Check for harmful keywords
        const harmfulResult = this.checkHarmfulKeywords(content);
        if (!harmfulResult.allowed) {
            flaggedContent.push(...(harmfulResult.flaggedContent || []));
        }
        // Check for sensitive data
        const sensitiveResult = this.checkSensitiveData(content);
        if (!sensitiveResult.allowed) {
            return sensitiveResult;
        }
        // If profanity or harmful keywords found, warn but allow
        if (flaggedContent.length > 0) {
            logger_1.logger.warn('Content flagged but allowed', { flaggedContent });
            return {
                allowed: true,
                reason: 'Content contains potentially inappropriate language',
                severity: 'low',
                flaggedContent,
            };
        }
        return {
            allowed: true,
        };
    }
    /**
     * Check for profanity
     */
    checkProfanity(content) {
        const lowerContent = content.toLowerCase();
        const found = [];
        for (const word of this.profanityList) {
            const regex = new RegExp(`\\b${word}\\b`, 'gi');
            if (regex.test(lowerContent)) {
                found.push(word);
            }
        }
        if (found.length > 0) {
            logger_1.logger.debug('Profanity detected', { words: found });
            return {
                allowed: true, // Allow but flag
                severity: 'low',
                flaggedContent: found,
            };
        }
        return { allowed: true };
    }
    /**
     * Check for malicious code patterns
     */
    checkMaliciousPatterns(content) {
        for (const pattern of this.maliciousPatterns) {
            const matches = content.match(pattern);
            if (matches) {
                logger_1.logger.warn('Malicious pattern detected', { pattern: pattern.toString(), matches });
                return {
                    allowed: false,
                    reason: 'Content contains potentially malicious code patterns',
                    severity: 'high',
                    flaggedContent: matches,
                };
            }
        }
        return { allowed: true };
    }
    /**
     * Check for harmful keywords
     */
    checkHarmfulKeywords(content) {
        const lowerContent = content.toLowerCase();
        const found = [];
        for (const keyword of this.harmfulKeywords) {
            if (lowerContent.includes(keyword)) {
                found.push(keyword);
            }
        }
        if (found.length > 3) {
            // Multiple harmful keywords = likely malicious
            logger_1.logger.warn('Multiple harmful keywords detected', { keywords: found });
            return {
                allowed: false,
                reason: 'Content contains multiple harmful keywords suggesting malicious intent',
                severity: 'high',
                flaggedContent: found,
            };
        }
        if (found.length > 0) {
            return {
                allowed: true, // Single keyword might be legitimate
                severity: 'medium',
                flaggedContent: found,
            };
        }
        return { allowed: true };
    }
    /**
     * Check for sensitive data (API keys, credentials, etc.)
     */
    checkSensitiveData(content) {
        for (const pattern of this.sensitivePatterns) {
            const matches = content.match(pattern);
            if (matches) {
                logger_1.logger.error('Sensitive data detected in prompt', { pattern: pattern.toString() });
                return {
                    allowed: false,
                    reason: 'Content contains sensitive data (API keys, credentials, or PII)',
                    severity: 'high',
                    flaggedContent: ['<redacted>'],
                };
            }
        }
        return { allowed: true };
    }
    /**
     * Moderate code generation output
     */
    moderateGeneratedCode(code) {
        // Check for dangerous code in generated output
        const dangerousPatterns = [
            /eval\s*\(/gi,
            /Function\s*\(/gi,
            /dangerouslySetInnerHTML/gi,
            /innerHTML\s*=/gi,
        ];
        for (const pattern of dangerousPatterns) {
            if (pattern.test(code)) {
                logger_1.logger.warn('Generated code contains potentially dangerous patterns', {
                    pattern: pattern.toString(),
                });
                return {
                    allowed: true, // Allow but warn
                    reason: 'Generated code contains potentially unsafe patterns',
                    severity: 'medium',
                };
            }
        }
        return { allowed: true };
    }
    /**
     * Assert that content is allowed, throw error if not
     */
    assertAllowed(content) {
        const result = this.moderate(content);
        if (!result.allowed) {
            throw new types_1.ModerationError(result.reason || 'Content violates moderation policies', result.severity || 'high');
        }
    }
}
exports.ModerationService = ModerationService;
exports.moderationService = ModerationService.getInstance();
exports.default = exports.moderationService;
//# sourceMappingURL=moderation.service.js.map