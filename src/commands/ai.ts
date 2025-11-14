import chalk from 'chalk';
import ora from 'ora';
import axios from 'axios';
import fs from 'fs-extra';
import { AICommandOptions, AIServiceError, ModerationError, ValidationError } from '../types';
import { logger } from '../utils/logger';
import { Validator } from '../utils/validator';
import { rateLimiter } from '../utils/rate-limiter';
import { moderationService } from '../services/moderation.service';
import { config } from '../config';

export async function aiCommand(prompt: string, options: AICommandOptions) {
  const spinner = ora('Connecting to AI model...').start();

  try {
    logger.info('AI command initiated', { model: options.model, hasContext: !!options.context });

    // Validate prompt
    const promptValidation = Validator.validatePrompt(prompt);
    if (!promptValidation.valid) {
      spinner.fail(chalk.red('Invalid prompt'));
      promptValidation.errors.forEach((error) => console.log(chalk.red(`  • ${error}`)));
      logger.error('Prompt validation failed', new Error(promptValidation.errors.join(', ')));
      return;
    }

    // Check rate limit
    if (!rateLimiter.isAllowed('ai-command')) {
      const resetTime = Math.ceil(rateLimiter.getResetTime('ai-command') / 1000);
      spinner.fail(chalk.red('Rate limit exceeded'));
      console.log(chalk.yellow(`\n⏳ Please try again in ${resetTime} seconds`));
      logger.warn('Rate limit exceeded for AI command');
      return;
    }

    // Moderate content
    spinner.text = 'Checking content safety...';
    if (config.get('enableModeration')) {
      const moderationResult = moderationService.moderate(prompt);

      if (!moderationResult.allowed) {
        spinner.fail(chalk.red('Content moderation failed'));
        console.log(chalk.red(`\n❌ ${moderationResult.reason}`));
        if (moderationResult.flaggedContent && moderationResult.flaggedContent.length > 0) {
          console.log(chalk.yellow('\nFlagged content:'));
          moderationResult.flaggedContent.forEach((item) => {
            console.log(chalk.gray(`  • ${item}`));
          });
        }
        logger.error('Content moderation failed', new ModerationError(
          moderationResult.reason || 'Unknown reason',
          moderationResult.severity || 'high'
        ));
        return;
      }

      if (moderationResult.severity && moderationResult.severity !== 'low') {
        console.log(chalk.yellow(`\n⚠️  Warning: ${moderationResult.reason || 'Content flagged'}`));
      }
    }

    // Record rate limit
    rateLimiter.recordRequest('ai-command');

    const modelUrl = config.get('aiModelUrl');
    const model = options.model || config.get('defaultModel');

    // Check if context file is provided
    let context = '';
    if (options.context) {
      // Validate context file path
      const pathValidation = Validator.validateFilePath(options.context);
      if (!pathValidation.valid) {
        spinner.fail(chalk.red('Invalid context file path'));
        pathValidation.errors.forEach((error) => console.log(chalk.red(`  • ${error}`)));
        logger.error('Context file path validation failed', new Error(pathValidation.errors.join(', ')));
        return;
      }

      if (await fs.pathExists(options.context)) {
        context = await fs.readFile(options.context, 'utf-8');
        prompt = `Context:\n${context}\n\nRequest: ${prompt}`;
        logger.debug('Context file loaded', { path: options.context, size: context.length });
      } else {
        spinner.warn(chalk.yellow(`Context file not found: ${options.context}`));
        logger.warn('Context file not found', { path: options.context });
      }
    }

    spinner.text = `Processing with ${model}...`;

    const response = await axios.post(
      `${modelUrl}/generate`,
      {
        prompt,
        model,
        max_tokens: config.get('maxTokens'),
        temperature: config.get('temperature'),
        stream: options.stream,
      },
      {
        timeout: 30000, // 30 second timeout
      }
    );

    spinner.succeed(chalk.green('AI Response:'));

    console.log('\n' + chalk.cyan('─'.repeat(60)));
    console.log(response.data.response || response.data);
    console.log(chalk.cyan('─'.repeat(60)) + '\n');

    logger.info('AI command completed successfully', {
      model,
      tokensUsed: response.data.tokens,
    });
  } catch (error: any) {
    spinner.fail(chalk.red('AI request failed'));

    if (error instanceof ValidationError) {
      error.errors.forEach((err) => console.log(chalk.red(`  • ${err}`)));
    } else if (error instanceof ModerationError) {
      console.log(chalk.red(`  • ${error.message}`));
    } else if (axios.isAxiosError(error)) {
      if (error.code === 'ECONNREFUSED') {
        console.log(chalk.yellow('\n💡 Tip: Start the model server with:'));
        console.log(chalk.gray('   model-forge serve mistral-7b'));
        console.log(chalk.gray('   or configure AI_MODEL_URL environment variable'));
        logger.error('AI model server is not running', error);
      } else if (error.code === 'ECONNABORTED' || error.message.includes('timeout')) {
        console.log(chalk.red('  • Request timed out. The AI model may be overloaded.'));
        logger.error('AI request timeout', error);
      } else {
        console.log(chalk.red(`  • ${error.message}`));
        logger.error('AI request failed', error);
      }
    } else {
      console.log(chalk.red(`  • ${error.message}`));
      logger.error('Unexpected error in AI command', error);
    }

    // Display remaining rate limit
    const remaining = rateLimiter.getRemaining('ai-command');
    if (remaining < 3) {
      console.log(chalk.yellow(`\n⚠️  Rate limit: ${remaining} requests remaining`));
    }
  }
}