"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.aiCommand = aiCommand;
const chalk_1 = __importDefault(require("chalk"));
const ora_1 = __importDefault(require("ora"));
const axios_1 = __importDefault(require("axios"));
const fs_extra_1 = __importDefault(require("fs-extra"));
const types_1 = require("../types");
const logger_1 = require("../utils/logger");
const validator_1 = require("../utils/validator");
const rate_limiter_1 = require("../utils/rate-limiter");
const moderation_service_1 = require("../services/moderation.service");
const config_1 = require("../config");
async function aiCommand(prompt, options) {
    const spinner = (0, ora_1.default)('Connecting to AI model...').start();
    try {
        logger_1.logger.info('AI command initiated', { model: options.model, hasContext: !!options.context });
        // Validate prompt
        const promptValidation = validator_1.Validator.validatePrompt(prompt);
        if (!promptValidation.valid) {
            spinner.fail(chalk_1.default.red('Invalid prompt'));
            promptValidation.errors.forEach((error) => console.log(chalk_1.default.red(`  • ${error}`)));
            logger_1.logger.error('Prompt validation failed', new Error(promptValidation.errors.join(', ')));
            return;
        }
        // Check rate limit
        if (!rate_limiter_1.rateLimiter.isAllowed('ai-command')) {
            const resetTime = Math.ceil(rate_limiter_1.rateLimiter.getResetTime('ai-command') / 1000);
            spinner.fail(chalk_1.default.red('Rate limit exceeded'));
            console.log(chalk_1.default.yellow(`\n⏳ Please try again in ${resetTime} seconds`));
            logger_1.logger.warn('Rate limit exceeded for AI command');
            return;
        }
        // Moderate content
        spinner.text = 'Checking content safety...';
        if (config_1.config.get('enableModeration')) {
            const moderationResult = moderation_service_1.moderationService.moderate(prompt);
            if (!moderationResult.allowed) {
                spinner.fail(chalk_1.default.red('Content moderation failed'));
                console.log(chalk_1.default.red(`\n❌ ${moderationResult.reason}`));
                if (moderationResult.flaggedContent && moderationResult.flaggedContent.length > 0) {
                    console.log(chalk_1.default.yellow('\nFlagged content:'));
                    moderationResult.flaggedContent.forEach((item) => {
                        console.log(chalk_1.default.gray(`  • ${item}`));
                    });
                }
                logger_1.logger.error('Content moderation failed', new types_1.ModerationError(moderationResult.reason || 'Unknown reason', moderationResult.severity || 'high'));
                return;
            }
            if (moderationResult.severity && moderationResult.severity !== 'low') {
                console.log(chalk_1.default.yellow(`\n⚠️  Warning: ${moderationResult.reason || 'Content flagged'}`));
            }
        }
        // Record rate limit
        rate_limiter_1.rateLimiter.recordRequest('ai-command');
        const modelUrl = config_1.config.get('aiModelUrl');
        const model = options.model || config_1.config.get('defaultModel');
        // Check if context file is provided
        let context = '';
        if (options.context) {
            // Validate context file path
            const pathValidation = validator_1.Validator.validateFilePath(options.context);
            if (!pathValidation.valid) {
                spinner.fail(chalk_1.default.red('Invalid context file path'));
                pathValidation.errors.forEach((error) => console.log(chalk_1.default.red(`  • ${error}`)));
                logger_1.logger.error('Context file path validation failed', new Error(pathValidation.errors.join(', ')));
                return;
            }
            if (await fs_extra_1.default.pathExists(options.context)) {
                context = await fs_extra_1.default.readFile(options.context, 'utf-8');
                prompt = `Context:\n${context}\n\nRequest: ${prompt}`;
                logger_1.logger.debug('Context file loaded', { path: options.context, size: context.length });
            }
            else {
                spinner.warn(chalk_1.default.yellow(`Context file not found: ${options.context}`));
                logger_1.logger.warn('Context file not found', { path: options.context });
            }
        }
        spinner.text = `Processing with ${model}...`;
        const response = await axios_1.default.post(`${modelUrl}/generate`, {
            prompt,
            model,
            max_tokens: config_1.config.get('maxTokens'),
            temperature: config_1.config.get('temperature'),
            stream: options.stream,
        }, {
            timeout: 30000, // 30 second timeout
        });
        spinner.succeed(chalk_1.default.green('AI Response:'));
        console.log('\n' + chalk_1.default.cyan('─'.repeat(60)));
        console.log(response.data.response || response.data);
        console.log(chalk_1.default.cyan('─'.repeat(60)) + '\n');
        logger_1.logger.info('AI command completed successfully', {
            model,
            tokensUsed: response.data.tokens,
        });
    }
    catch (error) {
        spinner.fail(chalk_1.default.red('AI request failed'));
        if (error instanceof types_1.ValidationError) {
            error.errors.forEach((err) => console.log(chalk_1.default.red(`  • ${err}`)));
        }
        else if (error instanceof types_1.ModerationError) {
            console.log(chalk_1.default.red(`  • ${error.message}`));
        }
        else if (axios_1.default.isAxiosError(error)) {
            if (error.code === 'ECONNREFUSED') {
                console.log(chalk_1.default.yellow('\n💡 Tip: Start the model server with:'));
                console.log(chalk_1.default.gray('   model-forge serve mistral-7b'));
                console.log(chalk_1.default.gray('   or configure AI_MODEL_URL environment variable'));
                logger_1.logger.error('AI model server is not running', error);
            }
            else if (error.code === 'ECONNABORTED' || error.message.includes('timeout')) {
                console.log(chalk_1.default.red('  • Request timed out. The AI model may be overloaded.'));
                logger_1.logger.error('AI request timeout', error);
            }
            else {
                console.log(chalk_1.default.red(`  • ${error.message}`));
                logger_1.logger.error('AI request failed', error);
            }
        }
        else {
            console.log(chalk_1.default.red(`  • ${error.message}`));
            logger_1.logger.error('Unexpected error in AI command', error);
        }
        // Display remaining rate limit
        const remaining = rate_limiter_1.rateLimiter.getRemaining('ai-command');
        if (remaining < 3) {
            console.log(chalk_1.default.yellow(`\n⚠️  Rate limit: ${remaining} requests remaining`));
        }
    }
}
//# sourceMappingURL=ai.js.map