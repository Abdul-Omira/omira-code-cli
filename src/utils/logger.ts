import chalk from 'chalk';
import { config } from '../config';

export enum LogLevel {
  DEBUG = 0,
  INFO = 1,
  WARN = 2,
  ERROR = 3,
}

class Logger {
  private static instance: Logger;
  private logLevel: LogLevel;

  private constructor() {
    const configLevel = config.get('logLevel');
    this.logLevel = LogLevel[configLevel.toUpperCase() as keyof typeof LogLevel] || LogLevel.INFO;
  }

  public static getInstance(): Logger {
    if (!Logger.instance) {
      Logger.instance = new Logger();
    }
    return Logger.instance;
  }

  private getTimestamp(): string {
    return new Date().toISOString();
  }

  private shouldLog(level: LogLevel): boolean {
    return level >= this.logLevel;
  }

  public debug(message: string, ...args: any[]): void {
    if (this.shouldLog(LogLevel.DEBUG)) {
      console.log(chalk.gray(`[${this.getTimestamp()}] [DEBUG] ${message}`), ...args);
    }
  }

  public info(message: string, ...args: any[]): void {
    if (this.shouldLog(LogLevel.INFO)) {
      console.log(chalk.blue(`[${this.getTimestamp()}] [INFO] ${message}`), ...args);
    }
  }

  public warn(message: string, ...args: any[]): void {
    if (this.shouldLog(LogLevel.WARN)) {
      console.warn(chalk.yellow(`[${this.getTimestamp()}] [WARN] ${message}`), ...args);
    }
  }

  public error(message: string, error?: Error | any, ...args: any[]): void {
    if (this.shouldLog(LogLevel.ERROR)) {
      console.error(chalk.red(`[${this.getTimestamp()}] [ERROR] ${message}`), ...args);
      if (error) {
        if (error instanceof Error) {
          console.error(chalk.red(`  Stack: ${error.stack}`));
        } else {
          console.error(chalk.red(`  Details:`, error));
        }
      }
    }
  }

  public success(message: string, ...args: any[]): void {
    console.log(chalk.green(`[${this.getTimestamp()}] [SUCCESS] ${message}`), ...args);
  }

  public setLevel(level: LogLevel | string): void {
    if (typeof level === 'string') {
      this.logLevel = LogLevel[level.toUpperCase() as keyof typeof LogLevel] || LogLevel.INFO;
    } else {
      this.logLevel = level;
    }
  }
}

export const logger = Logger.getInstance();
export default logger;
