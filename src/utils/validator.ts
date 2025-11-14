import path from 'path';
import { ValidationResult, ValidationError } from '../types';

export class Validator {
  /**
   * Validate project name
   */
  static validateProjectName(name: string): ValidationResult {
    const errors: string[] = [];
    const warnings: string[] = [];

    if (!name || name.trim().length === 0) {
      errors.push('Project name cannot be empty');
    }

    if (name.length > 214) {
      errors.push('Project name must be less than 214 characters');
    }

    if (!/^[a-z0-9-_]+$/i.test(name)) {
      errors.push('Project name can only contain alphanumeric characters, hyphens, and underscores');
    }

    if (/^[._]/.test(name)) {
      errors.push('Project name cannot start with a dot or underscore');
    }

    if (/\s/.test(name)) {
      errors.push('Project name cannot contain spaces');
    }

    return {
      valid: errors.length === 0,
      errors,
      warnings,
    };
  }

  /**
   * Validate file path to prevent path traversal
   */
  static validateFilePath(filePath: string, basePath: string = process.cwd()): ValidationResult {
    const errors: string[] = [];
    const warnings: string[] = [];

    if (!filePath || filePath.trim().length === 0) {
      errors.push('File path cannot be empty');
    }

    // Resolve the path and check if it's within the base path
    const resolvedPath = path.resolve(basePath, filePath);
    const normalizedBase = path.resolve(basePath);

    if (!resolvedPath.startsWith(normalizedBase)) {
      errors.push('Invalid file path: path traversal detected');
    }

    // Check for suspicious patterns
    if (filePath.includes('..')) {
      warnings.push('File path contains ".." which may be suspicious');
    }

    if (/[<>:"|?*]/.test(filePath)) {
      errors.push('File path contains invalid characters');
    }

    return {
      valid: errors.length === 0,
      errors,
      warnings,
    };
  }

  /**
   * Validate AI prompt length and content
   */
  static validatePrompt(prompt: string, maxLength: number = 2000): ValidationResult {
    const errors: string[] = [];
    const warnings: string[] = [];

    if (!prompt || prompt.trim().length === 0) {
      errors.push('Prompt cannot be empty');
    }

    if (prompt.length > maxLength) {
      errors.push(`Prompt exceeds maximum length of ${maxLength} characters`);
    }

    // Check for extremely repetitive content (possible attack)
    const uniqueChars = new Set(prompt).size;
    if (uniqueChars < 5 && prompt.length > 50) {
      warnings.push('Prompt appears to be highly repetitive');
    }

    return {
      valid: errors.length === 0,
      errors,
      warnings,
    };
  }

  /**
   * Sanitize input string
   */
  static sanitizeInput(input: string): string {
    if (!input) return '';

    return input
      .trim()
      .replace(/[<>]/g, '') // Remove potential HTML/XML tags
      .replace(/[\x00-\x1F\x7F]/g, ''); // Remove control characters
  }

  /**
   * Validate and sanitize file name
   */
  static sanitizeFileName(fileName: string): string {
    if (!fileName) return '';

    return fileName
      .trim()
      .replace(/[<>:"|?*]/g, '') // Remove invalid filename characters
      .replace(/\.\./g, '') // Remove path traversal attempts
      .replace(/^\.+/, ''); // Remove leading dots
  }

  /**
   * Throw ValidationError if validation fails
   */
  static assertValid(result: ValidationResult): void {
    if (!result.valid) {
      throw new ValidationError('Validation failed', result.errors);
    }
  }
}

export default Validator;
