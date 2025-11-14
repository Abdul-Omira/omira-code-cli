"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.logger = exports.LogLevel = void 0;
const chalk_1 = __importDefault(require("chalk"));
const config_1 = require("../config");
var LogLevel;
(function (LogLevel) {
    LogLevel[LogLevel["DEBUG"] = 0] = "DEBUG";
    LogLevel[LogLevel["INFO"] = 1] = "INFO";
    LogLevel[LogLevel["WARN"] = 2] = "WARN";
    LogLevel[LogLevel["ERROR"] = 3] = "ERROR";
})(LogLevel || (exports.LogLevel = LogLevel = {}));
class Logger {
    static instance;
    logLevel;
    constructor() {
        const configLevel = config_1.config.get('logLevel');
        this.logLevel = LogLevel[configLevel.toUpperCase()] || LogLevel.INFO;
    }
    static getInstance() {
        if (!Logger.instance) {
            Logger.instance = new Logger();
        }
        return Logger.instance;
    }
    getTimestamp() {
        return new Date().toISOString();
    }
    shouldLog(level) {
        return level >= this.logLevel;
    }
    debug(message, ...args) {
        if (this.shouldLog(LogLevel.DEBUG)) {
            console.log(chalk_1.default.gray(`[${this.getTimestamp()}] [DEBUG] ${message}`), ...args);
        }
    }
    info(message, ...args) {
        if (this.shouldLog(LogLevel.INFO)) {
            console.log(chalk_1.default.blue(`[${this.getTimestamp()}] [INFO] ${message}`), ...args);
        }
    }
    warn(message, ...args) {
        if (this.shouldLog(LogLevel.WARN)) {
            console.warn(chalk_1.default.yellow(`[${this.getTimestamp()}] [WARN] ${message}`), ...args);
        }
    }
    error(message, error, ...args) {
        if (this.shouldLog(LogLevel.ERROR)) {
            console.error(chalk_1.default.red(`[${this.getTimestamp()}] [ERROR] ${message}`), ...args);
            if (error) {
                if (error instanceof Error) {
                    console.error(chalk_1.default.red(`  Stack: ${error.stack}`));
                }
                else {
                    console.error(chalk_1.default.red(`  Details:`, error));
                }
            }
        }
    }
    success(message, ...args) {
        console.log(chalk_1.default.green(`[${this.getTimestamp()}] [SUCCESS] ${message}`), ...args);
    }
    setLevel(level) {
        if (typeof level === 'string') {
            this.logLevel = LogLevel[level.toUpperCase()] || LogLevel.INFO;
        }
        else {
            this.logLevel = level;
        }
    }
}
exports.logger = Logger.getInstance();
exports.default = exports.logger;
//# sourceMappingURL=logger.js.map