import { AppConfig } from '../types';
import path from 'path';
import os from 'os';

class ConfigManager {
  private static instance: ConfigManager;
  private config: AppConfig;

  private constructor() {
    this.config = this.loadConfig();
  }

  public static getInstance(): ConfigManager {
    if (!ConfigManager.instance) {
      ConfigManager.instance = new ConfigManager();
    }
    return ConfigManager.instance;
  }

  private loadConfig(): AppConfig {
    return {
      aiModelUrl: process.env.AI_MODEL_URL || 'http://localhost:8080',
      defaultModel: process.env.DEFAULT_AI_MODEL || 'mistral-7b',
      templatesDir: process.env.OMIRA_TEMPLATES_DIR || path.join(os.homedir(), '.omira', 'templates'),
      logLevel: (process.env.LOG_LEVEL as AppConfig['logLevel']) || 'info',
      maxTokens: parseInt(process.env.MAX_TOKENS || '500', 10),
      temperature: parseFloat(process.env.TEMPERATURE || '0.7'),
      enableModeration: process.env.ENABLE_MODERATION !== 'false',
      rateLimit: {
        maxRequests: parseInt(process.env.RATE_LIMIT_MAX || '10', 10),
        windowMs: parseInt(process.env.RATE_LIMIT_WINDOW || '60000', 10),
      },
    };
  }

  public get<K extends keyof AppConfig>(key: K): AppConfig[K] {
    return this.config[key];
  }

  public set<K extends keyof AppConfig>(key: K, value: AppConfig[K]): void {
    this.config[key] = value;
  }

  public getAll(): AppConfig {
    return { ...this.config };
  }

  public reload(): void {
    this.config = this.loadConfig();
  }
}

export const config = ConfigManager.getInstance();
export default config;
