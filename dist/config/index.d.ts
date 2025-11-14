import { AppConfig } from '../types';
declare class ConfigManager {
    private static instance;
    private config;
    private constructor();
    static getInstance(): ConfigManager;
    private loadConfig;
    get<K extends keyof AppConfig>(key: K): AppConfig[K];
    set<K extends keyof AppConfig>(key: K, value: AppConfig[K]): void;
    getAll(): AppConfig;
    reload(): void;
}
export declare const config: ConfigManager;
export default config;
//# sourceMappingURL=index.d.ts.map