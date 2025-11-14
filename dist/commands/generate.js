"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.generateCommand = generateCommand;
const chalk_1 = __importDefault(require("chalk"));
const ora_1 = __importDefault(require("ora"));
const fs_extra_1 = __importDefault(require("fs-extra"));
const path_1 = __importDefault(require("path"));
const types_1 = require("../types");
const logger_1 = require("../utils/logger");
const validator_1 = require("../utils/validator");
const moderation_service_1 = require("../services/moderation.service");
async function generateCommand(type, options) {
    const spinner = (0, ora_1.default)(`Generating ${type}...`).start();
    try {
        logger_1.logger.info('Generate command initiated', { type, options });
        // Validate generation type
        const validTypes = [
            'component',
            'hook',
            'api',
            'service',
            'model',
            'test',
            'dockerfile',
            'ci',
        ];
        if (!validTypes.includes(type.toLowerCase())) {
            spinner.fail(chalk_1.default.red(`Unknown generation type: ${type}`));
            console.log(chalk_1.default.yellow('\nValid types:'));
            validTypes.forEach((t) => console.log(chalk_1.default.gray(`  • ${t}`)));
            logger_1.logger.error('Invalid generation type', new Error(`Unknown type: ${type}`));
            return;
        }
        const name = options.name || `Generated${type.charAt(0).toUpperCase() + type.slice(1)}`;
        const outputPath = options.output || process.cwd();
        // Validate name if provided
        if (options.name) {
            const nameValidation = validator_1.Validator.validateProjectName(options.name);
            if (!nameValidation.valid) {
                spinner.fail(chalk_1.default.red('Invalid name'));
                nameValidation.errors.forEach((error) => console.log(chalk_1.default.red(`  • ${error}`)));
                logger_1.logger.error('Name validation failed', new Error(nameValidation.errors.join(', ')));
                return;
            }
        }
        // Validate output path
        if (options.output) {
            const pathValidation = validator_1.Validator.validateFilePath(options.output);
            if (!pathValidation.valid) {
                spinner.fail(chalk_1.default.red('Invalid output path'));
                pathValidation.errors.forEach((error) => console.log(chalk_1.default.red(`  • ${error}`)));
                logger_1.logger.error('Output path validation failed', new Error(pathValidation.errors.join(', ')));
                return;
            }
        }
        // Sanitize name
        const sanitizedName = validator_1.Validator.sanitizeFileName(name);
        let content;
        switch (type.toLowerCase()) {
            case 'component':
                content = generateReactComponent(sanitizedName);
                break;
            case 'api':
                content = generateAPIEndpoint(sanitizedName);
                break;
            case 'hook':
                content = generateReactHook(sanitizedName);
                break;
            case 'service':
                content = generateService(sanitizedName);
                break;
            case 'model':
                content = generateModel(sanitizedName);
                break;
            case 'test':
                content = generateTest(sanitizedName);
                break;
            case 'dockerfile':
                content = generateDockerfile();
                break;
            case 'ci':
                content = generateCIConfig();
                break;
            default:
                // This should never happen due to earlier validation
                spinner.fail(chalk_1.default.red(`Unknown generation type: ${type}`));
                return;
        }
        // Moderate generated code for safety
        const moderationResult = moderation_service_1.moderationService.moderateGeneratedCode(content);
        if (moderationResult.severity && moderationResult.severity === 'high') {
            console.log(chalk_1.default.yellow(`\n⚠️  Warning: ${moderationResult.reason}`));
            logger_1.logger.warn('Generated code flagged', { type, reason: moderationResult.reason });
        }
        if (options.dryRun) {
            spinner.succeed(chalk_1.default.green('Dry run - Generated content:'));
            console.log(chalk_1.default.gray('─'.repeat(50)));
            console.log(content);
            console.log(chalk_1.default.gray('─'.repeat(50)));
            logger_1.logger.debug('Dry run completed', { type, contentLength: content.length });
            return;
        }
        const fileName = getFileName(type, sanitizedName);
        const filePath = path_1.default.join(outputPath, fileName);
        // Ensure output directory exists
        await fs_extra_1.default.ensureDir(path_1.default.dirname(filePath));
        await fs_extra_1.default.writeFile(filePath, content);
        spinner.succeed(chalk_1.default.green(`✨ Generated ${fileName}`));
        console.log(chalk_1.default.cyan(`📁 Location: ${filePath}`));
        logger_1.logger.success('Code generated successfully', { type, fileName, path: filePath });
    }
    catch (error) {
        spinner.fail(chalk_1.default.red('Failed to generate code'));
        if (error instanceof types_1.ValidationError) {
            error.errors.forEach((err) => console.log(chalk_1.default.red(`  • ${err}`)));
        }
        else {
            console.log(chalk_1.default.red(`  • ${error.message || error}`));
        }
        logger_1.logger.error('Code generation failed', error);
    }
}
function generateReactComponent(name) {
    return `import React from 'react';
import styles from './${name}.module.css';

interface ${name}Props {
  className?: string;
  children?: React.ReactNode;
}

export const ${name}: React.FC<${name}Props> = ({ className, children }) => {
  return (
    <div className={\`\${styles.container} \${className || ''}\`}>
      {children}
    </div>
  );
};

export default ${name};`;
}
function generateReactHook(name) {
    const hookName = name.startsWith('use') ? name : `use${name}`;
    return `import { useState, useEffect, useCallback } from 'react';

interface ${hookName}Options {
  initialValue?: any;
  onUpdate?: (value: any) => void;
}

export const ${hookName} = (options: ${hookName}Options = {}) => {
  const { initialValue, onUpdate } = options;
  const [value, setValue] = useState(initialValue);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<Error | null>(null);

  useEffect(() => {
    if (onUpdate && value !== undefined) {
      onUpdate(value);
    }
  }, [value, onUpdate]);

  const updateValue = useCallback((newValue: any) => {
    setLoading(true);
    try {
      setValue(newValue);
      setError(null);
    } catch (err) {
      setError(err as Error);
    } finally {
      setLoading(false);
    }
  }, []);

  return {
    value,
    setValue: updateValue,
    loading,
    error,
  };
};

export default ${hookName};`;
}
function generateAPIEndpoint(name) {
    return `import { Request, Response, NextFunction } from 'express';

export interface ${name}Request extends Request {
  body: {
    // Define request body structure
  };
  params: {
    id?: string;
  };
}

export const get${name} = async (
  req: ${name}Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const { id } = req.params;
    
    // Implement GET logic
    const result = await fetch${name}(id);
    
    res.status(200).json({
      success: true,
      data: result,
    });
  } catch (error) {
    next(error);
  }
};

export const create${name} = async (
  req: ${name}Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const data = req.body;
    
    // Validate input
    if (!data) {
      return res.status(400).json({
        success: false,
        error: 'Invalid input',
      });
    }
    
    // Implement CREATE logic
    const result = await save${name}(data);
    
    res.status(201).json({
      success: true,
      data: result,
    });
  } catch (error) {
    next(error);
  }
};

export const update${name} = async (
  req: ${name}Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const { id } = req.params;
    const data = req.body;
    
    // Implement UPDATE logic
    const result = await modify${name}(id, data);
    
    res.status(200).json({
      success: true,
      data: result,
    });
  } catch (error) {
    next(error);
  }
};

export const delete${name} = async (
  req: ${name}Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const { id } = req.params;
    
    // Implement DELETE logic
    await remove${name}(id);
    
    res.status(204).send();
  } catch (error) {
    next(error);
  }
};

// Helper functions (implement these based on your data layer)
async function fetch${name}(id?: string) {
  // Implement data fetching
  return {};
}

async function save${name}(data: any) {
  // Implement data saving
  return data;
}

async function modify${name}(id: string | undefined, data: any) {
  // Implement data modification
  return data;
}

async function remove${name}(id: string | undefined) {
  // Implement data removal
}`;
}
function generateService(name) {
    return `import axios from 'axios';

export class ${name}Service {
  private baseURL: string;
  private headers: Record<string, string>;

  constructor(baseURL = process.env.API_URL || 'http://localhost:3000') {
    this.baseURL = baseURL;
    this.headers = {
      'Content-Type': 'application/json',
    };
  }

  setAuthToken(token: string) {
    this.headers['Authorization'] = \`Bearer \${token}\`;
  }

  async get<T>(endpoint: string, params?: any): Promise<T> {
    try {
      const response = await axios.get(\`\${this.baseURL}\${endpoint}\`, {
        headers: this.headers,
        params,
      });
      return response.data;
    } catch (error) {
      this.handleError(error);
      throw error;
    }
  }

  async post<T>(endpoint: string, data: any): Promise<T> {
    try {
      const response = await axios.post(\`\${this.baseURL}\${endpoint}\`, data, {
        headers: this.headers,
      });
      return response.data;
    } catch (error) {
      this.handleError(error);
      throw error;
    }
  }

  async put<T>(endpoint: string, data: any): Promise<T> {
    try {
      const response = await axios.put(\`\${this.baseURL}\${endpoint}\`, data, {
        headers: this.headers,
      });
      return response.data;
    } catch (error) {
      this.handleError(error);
      throw error;
    }
  }

  async delete<T>(endpoint: string): Promise<T> {
    try {
      const response = await axios.delete(\`\${this.baseURL}\${endpoint}\`, {
        headers: this.headers,
      });
      return response.data;
    } catch (error) {
      this.handleError(error);
      throw error;
    }
  }

  private handleError(error: any) {
    if (axios.isAxiosError(error)) {
      console.error('API Error:', error.response?.data || error.message);
    } else {
      console.error('Unexpected error:', error);
    }
  }
}

export default new ${name}Service();`;
}
function generateModel(name) {
    return `export interface ${name} {
  id: string;
  createdAt: Date;
  updatedAt: Date;
  // Add your model properties here
}

export class ${name}Model implements ${name} {
  id: string;
  createdAt: Date;
  updatedAt: Date;

  constructor(data: Partial<${name}> = {}) {
    this.id = data.id || this.generateId();
    this.createdAt = data.createdAt || new Date();
    this.updatedAt = data.updatedAt || new Date();
  }

  private generateId(): string {
    return Math.random().toString(36).substring(2) + Date.now().toString(36);
  }

  toJSON(): ${name} {
    return {
      id: this.id,
      createdAt: this.createdAt,
      updatedAt: this.updatedAt,
    };
  }

  static fromJSON(json: any): ${name}Model {
    return new ${name}Model({
      id: json.id,
      createdAt: new Date(json.createdAt),
      updatedAt: new Date(json.updatedAt),
    });
  }

  validate(): boolean {
    // Add validation logic
    return true;
  }
}`;
}
function generateTest(name) {
    return `import { describe, it, expect, beforeEach, afterEach, jest } from '@jest/globals';

describe('${name}', () => {
  let instance: any;

  beforeEach(() => {
    // Setup before each test
    instance = new ${name}();
  });

  afterEach(() => {
    // Cleanup after each test
    jest.clearAllMocks();
  });

  describe('initialization', () => {
    it('should create an instance', () => {
      expect(instance).toBeDefined();
    });

    it('should have required properties', () => {
      // Add your property checks
      expect(instance).toHaveProperty('id');
    });
  });

  describe('methods', () => {
    it('should perform expected operation', async () => {
      // Add your test logic
      const result = await instance.someMethod();
      expect(result).toBeDefined();
    });

    it('should handle errors gracefully', async () => {
      // Test error handling
      await expect(instance.methodThatThrows()).rejects.toThrow();
    });
  });

  describe('edge cases', () => {
    it('should handle null input', () => {
      const result = instance.processInput(null);
      expect(result).toBeNull();
    });

    it('should handle empty input', () => {
      const result = instance.processInput('');
      expect(result).toBe('');
    });
  });
});`;
}
function generateDockerfile() {
    return `# Build stage
FROM node:18-alpine AS builder

WORKDIR /app

# Copy package files
COPY package*.json ./
COPY tsconfig.json ./

# Install dependencies
RUN npm ci

# Copy source code
COPY src ./src

# Build application
RUN npm run build

# Production stage
FROM node:18-alpine

WORKDIR /app

# Copy package files
COPY package*.json ./

# Install production dependencies only
RUN npm ci --only=production && npm cache clean --force

# Copy built application
COPY --from=builder /app/dist ./dist

# Create non-root user
RUN addgroup -g 1001 -S nodejs && \
    adduser -S nodejs -u 1001

# Change ownership
RUN chown -R nodejs:nodejs /app

USER nodejs

# Expose port
EXPOSE 3000

# Health check
HEALTHCHECK --interval=30s --timeout=3s --start-period=5s --retries=3 \
  CMD node -e "require('http').get('http://localhost:3000/health', (r) => {r.statusCode === 200 ? process.exit(0) : process.exit(1)})"

# Start application
CMD ["node", "dist/index.js"]`;
}
function generateCIConfig() {
    return `name: CI/CD Pipeline

on:
  push:
    branches: [ main, develop ]
  pull_request:
    branches: [ main ]

jobs:
  test:
    runs-on: ubuntu-latest
    
    strategy:
      matrix:
        node-version: [18.x, 20.x]
    
    steps:
    - uses: actions/checkout@v3
    
    - name: Use Node.js \${{ matrix.node-version }}
      uses: actions/setup-node@v3
      with:
        node-version: \${{ matrix.node-version }}
        cache: 'npm'
    
    - name: Install dependencies
      run: npm ci
    
    - name: Run linter
      run: npm run lint
    
    - name: Run tests
      run: npm test -- --coverage
    
    - name: Build
      run: npm run build
    
    - name: Upload coverage
      uses: codecov/codecov-action@v3
      with:
        token: \${{ secrets.CODECOV_TOKEN }}

  deploy:
    needs: test
    runs-on: ubuntu-latest
    if: github.ref == 'refs/heads/main'
    
    steps:
    - uses: actions/checkout@v3
    
    - name: Deploy to production
      run: |
        echo "Deploying to production..."
        # Add your deployment script here`;
}
function getFileName(type, name) {
    const fileMap = {
        component: `${name}.tsx`,
        hook: `${name}.ts`,
        api: `${name}.controller.ts`,
        service: `${name}.service.ts`,
        model: `${name}.model.ts`,
        test: `${name}.test.ts`,
        dockerfile: 'Dockerfile',
        ci: '.github/workflows/ci.yml',
    };
    return fileMap[type.toLowerCase()] || `${name}.ts`;
}
//# sourceMappingURL=generate.js.map