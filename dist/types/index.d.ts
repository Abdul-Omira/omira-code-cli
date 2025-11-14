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
export type ProjectType = 'react' | 'node' | 'express' | 'next' | 'vue' | 'python';
export type GenerationType = 'component' | 'hook' | 'api' | 'service' | 'model' | 'test' | 'dockerfile' | 'ci';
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
export declare class ValidationError extends Error {
    errors: string[];
    constructor(message: string, errors: string[]);
}
export declare class ModerationError extends Error {
    severity: string;
    constructor(message: string, severity: string);
}
export declare class AIServiceError extends Error {
    statusCode?: number | undefined;
    constructor(message: string, statusCode?: number | undefined);
}
//# sourceMappingURL=index.d.ts.map