"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.AIServiceError = exports.ModerationError = exports.ValidationError = void 0;
// Error Types
class ValidationError extends Error {
    errors;
    constructor(message, errors) {
        super(message);
        this.errors = errors;
        this.name = 'ValidationError';
    }
}
exports.ValidationError = ValidationError;
class ModerationError extends Error {
    severity;
    constructor(message, severity) {
        super(message);
        this.severity = severity;
        this.name = 'ModerationError';
    }
}
exports.ModerationError = ModerationError;
class AIServiceError extends Error {
    statusCode;
    constructor(message, statusCode) {
        super(message);
        this.statusCode = statusCode;
        this.name = 'AIServiceError';
    }
}
exports.AIServiceError = AIServiceError;
//# sourceMappingURL=index.js.map