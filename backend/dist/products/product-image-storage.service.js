var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
import { DeleteObjectCommand, PutObjectCommand, S3Client, } from '@aws-sdk/client-s3';
import { Injectable, ServiceUnavailableException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { randomUUID } from 'node:crypto';
const IMAGE_EXTENSIONS = {
    'image/jpeg': '.jpg',
    'image/png': '.png',
    'image/webp': '.webp',
    'image/gif': '.gif',
};
let ProductImageStorageService = class ProductImageStorageService {
    config;
    client = null;
    constructor(config) {
        this.config = config;
    }
    async upload(file) {
        const extension = IMAGE_EXTENSIONS[file.mimetype];
        if (!extension) {
            throw new ServiceUnavailableException('Format image non pris en charge. Utilisez JPEG, PNG, WebP ou GIF.');
        }
        const settings = this.getSettings();
        const key = `products/${randomUUID()}${extension}`;
        await this.getClient(settings).send(new PutObjectCommand({
            Bucket: settings.bucket,
            Key: key,
            Body: file.buffer,
            ContentLength: file.size,
            ContentType: file.mimetype,
            CacheControl: 'public, max-age=31536000, immutable',
        }));
        return `${settings.publicUrl}/${settings.bucket}/${key}`;
    }
    async delete(publicObjectUrl) {
        if (!/^https?:\/\//i.test(publicObjectUrl))
            return;
        const settings = this.getSettings();
        const key = this.getObjectKey(publicObjectUrl, settings);
        if (!key)
            return;
        await this.getClient(settings).send(new DeleteObjectCommand({
            Bucket: settings.bucket,
            Key: key,
        }));
    }
    getSettings() {
        const endpoint = this.config.get('MINIO_ENDPOINT');
        const publicUrl = this.config
            .get('MINIO_PUBLIC_URL')
            ?.replace(/\/+$/, '');
        const bucket = this.config.get('MINIO_BUCKET');
        const accessKeyId = this.config.get('MINIO_ACCESS_KEY');
        const secretAccessKey = this.config.get('MINIO_SECRET_KEY');
        if (!endpoint ||
            !publicUrl ||
            !bucket ||
            !accessKeyId ||
            !secretAccessKey) {
            throw new ServiceUnavailableException('Le stockage MinIO des images n’est pas configuré');
        }
        return { endpoint, publicUrl, bucket, accessKeyId, secretAccessKey };
    }
    getClient(settings) {
        if (!this.client) {
            this.client = new S3Client({
                endpoint: settings.endpoint,
                region: 'us-east-1',
                forcePathStyle: true,
                credentials: {
                    accessKeyId: settings.accessKeyId,
                    secretAccessKey: settings.secretAccessKey,
                },
            });
        }
        return this.client;
    }
    getObjectKey(objectUrl, settings) {
        const url = new URL(objectUrl);
        const publicUrl = new URL(settings.publicUrl);
        const prefix = `${publicUrl.pathname.replace(/\/+$/, '')}/${settings.bucket}/`;
        if (url.origin !== publicUrl.origin || !url.pathname.startsWith(prefix)) {
            return null;
        }
        const key = decodeURIComponent(url.pathname.slice(prefix.length));
        return key.startsWith('products/') ? key : null;
    }
};
ProductImageStorageService = __decorate([
    Injectable(),
    __metadata("design:paramtypes", [ConfigService])
], ProductImageStorageService);
export { ProductImageStorageService };
//# sourceMappingURL=product-image-storage.service.js.map