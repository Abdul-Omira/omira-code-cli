import { ValidationResult } from '../types';
export declare class Validator {
    /**
     * Validate project name
     */
    static validateProjectName(name: string): ValidationResult;
    /**
     * Validate file path to prevent path traversal
     */
    static validateFilePath(filePath: string, basePath?: string): ValidationResult;
    /**
     * Validate AI prompt length and content
     */
    static validatePrompt(prompt: string, maxLength?: number): ValidationResult;
    /**
     * Sanitize input string
     */
    static sanitizeInput(input: string): string;
    /**
     * Validate and sanitize file name
     */
    static sanitizeFileName(fileName: string): string;
    /**
     * Throw ValidationError if validation fails
     */
    static assertValid(result: ValidationResult): void;
}
export default Validator;
//# sourceMappingURL=validator.d.ts.map