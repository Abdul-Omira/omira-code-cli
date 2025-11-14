export declare enum LogLevel {
    DEBUG = 0,
    INFO = 1,
    WARN = 2,
    ERROR = 3
}
declare class Logger {
    private static instance;
    private logLevel;
    private constructor();
    static getInstance(): Logger;
    private getTimestamp;
    private shouldLog;
    debug(message: string, ...args: any[]): void;
    info(message: string, ...args: any[]): void;
    warn(message: string, ...args: any[]): void;
    error(message: string, error?: Error | any, ...args: any[]): void;
    success(message: string, ...args: any[]): void;
    setLevel(level: LogLevel | string): void;
}
export declare const logger: Logger;
export default logger;
//# sourceMappingURL=logger.d.ts.map