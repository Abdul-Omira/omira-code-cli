// Command Options
export interface CreateCommandOptions {
  template?: string;
  force?: boolean;
  typescript?: boolean;
  javascript?: boolean;
}

export interface GenerateCommandOptions {
  name?: string;
  output?: string;
  dryRun?: boolean;
}

export interface AnalyzeCommandOptions {
  recursive?: boolean;
  fix?: boolean;
  report?: 'json' | 'html' | 'console';
}

export interface RefactorCommandOptions {
  pattern?: string;
  preview?: boolean;
  backup?: boolean;
}

export interface TestCommandOptions {
  generate?: boolean;
  coverage?: boolean;
  watch?: boolean;
}

export interface AICommandOptions {
  context?: string;
  model?: string;
  stream?: boolean;
}

// Service Responses
export interface AIResponse {
  response: string;
  model: string;
  timestamp: Date;
  tokens?: number;
}

export interface ModerationResult {
  allowed: boolean;
  reason?: string;
  severity?: 'low' | 'medium' | 'high';
  flaggedContent?: string[];
}

export interface ValidationResult {
  valid: boolean;
  errors: string[];
  warnings: string[];
}

// Project Types
export type ProjectType = 'react' | 'node' | 'express' | 'next' | 'vue' | 'python';
export type GenerationType = 'component' | 'hook' | 'api' | 'service' | 'model' | 'test' | 'dockerfile' | 'ci';

// Configuration
export interface AppConfig {
  aiModelUrl: string;
  defaultModel: string;
  templatesDir: string;
  logLevel: 'debug' | 'info' | 'warn' | 'error';
  maxTokens: number;
  temperature: number;
  enableModeration: boolean;
  rateLimit: {
    maxRequests: number;
    windowMs: number;
  };
}

// Error Types
export class ValidationError extends Error {
  constructor(message: string, public errors: string[]) {
    super(message);
    this.name = 'ValidationError';
  }
}

export class ModerationError extends Error {
  constructor(message: string, public severity: string) {
    super(message);
    this.name = 'ModerationError';
  }
}

export class AIServiceError extends Error {
  constructor(message: string, public statusCode?: number) {
    super(message);
    this.name = 'AIServiceError';
  }
}
