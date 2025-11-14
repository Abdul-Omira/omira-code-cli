"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.config = void 0;
const path_1 = __importDefault(require("path"));
const os_1 = __importDefault(require("os"));
class ConfigManager {
    static instance;
    config;
    constructor() {
        this.config = this.loadConfig();
    }
    static getInstance() {
        if (!ConfigManager.instance) {
            ConfigManager.instance = new ConfigManager();
        }
        return ConfigManager.instance;
    }
    loadConfig() {
        return {
            aiModelUrl: process.env.AI_MODEL_URL || 'http://localhost:8080',
            defaultModel: process.env.DEFAULT_AI_MODEL || 'mistral-7b',
            templatesDir: process.env.OMIRA_TEMPLATES_DIR || path_1.default.join(os_1.default.homedir(), '.omira', 'templates'),
            logLevel: process.env.LOG_LEVEL || 'info',
            maxTokens: parseInt(process.env.MAX_TOKENS || '500', 10),
            temperature: parseFloat(process.env.TEMPERATURE || '0.7'),
            enableModeration: process.env.ENABLE_MODERATION !== 'false',
            rateLimit: {
                maxRequests: parseInt(process.env.RATE_LIMIT_MAX || '10', 10),
                windowMs: parseInt(process.env.RATE_LIMIT_WINDOW || '60000', 10),
            },
        };
    }
    get(key) {
        return this.config[key];
    }
    set(key, value) {
        this.config[key] = value;
    }
    getAll() {
        return { ...this.config };
    }
    reload() {
        this.config = this.loadConfig();
    }
}
exports.config = ConfigManager.getInstance();
exports.default = exports.config;
//# sourceMappingURL=index.js.map