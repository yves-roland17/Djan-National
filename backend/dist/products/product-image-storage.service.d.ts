import { ConfigService } from '@nestjs/config';
export declare class ProductImageStorageService {
    private readonly config;
    private client;
    constructor(config: ConfigService);
    upload(file: Express.Multer.File): Promise<string>;
    delete(publicObjectUrl: string): Promise<void>;
    private getSettings;
    private getClient;
    private getObjectKey;
}
