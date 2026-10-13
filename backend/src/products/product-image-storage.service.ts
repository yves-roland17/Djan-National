import {
  DeleteObjectCommand,
  PutObjectCommand,
  S3Client,
} from '@aws-sdk/client-s3';
import { Injectable, ServiceUnavailableException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { randomUUID } from 'node:crypto';

const IMAGE_EXTENSIONS: Record<string, string> = {
  'image/jpeg': '.jpg',
  'image/png': '.png',
  'image/webp': '.webp',
  'image/gif': '.gif',
};

interface MinioSettings {
  endpoint: string;
  publicUrl: string;
  bucket: string;
  accessKeyId: string;
  secretAccessKey: string;
}

@Injectable()
export class ProductImageStorageService {
  private client: S3Client | null = null;

  constructor(private readonly config: ConfigService) {}

  async upload(file: Express.Multer.File): Promise<string> {
    const extension = IMAGE_EXTENSIONS[file.mimetype];
    if (!extension) {
      throw new ServiceUnavailableException(
        'Format image non pris en charge. Utilisez JPEG, PNG, WebP ou GIF.',
      );
    }

    const settings = this.getSettings();
    const key = `products/${randomUUID()}${extension}`;
    await this.getClient(settings).send(
      new PutObjectCommand({
        Bucket: settings.bucket,
        Key: key,
        Body: file.buffer,
        ContentLength: file.size,
        ContentType: file.mimetype,
        CacheControl: 'public, max-age=31536000, immutable',
      }),
    );

    return `${settings.publicUrl}/${settings.bucket}/${key}`;
  }

  async delete(publicObjectUrl: string): Promise<void> {
    if (!/^https?:\/\//i.test(publicObjectUrl)) return;
    const settings = this.getSettings();
    const key = this.getObjectKey(publicObjectUrl, settings);
    if (!key) return;

    await this.getClient(settings).send(
      new DeleteObjectCommand({
        Bucket: settings.bucket,
        Key: key,
      }),
    );
  }

  private getSettings(): MinioSettings {
    const endpoint = this.config.get<string>('MINIO_ENDPOINT');
    const publicUrl = this.config
      .get<string>('MINIO_PUBLIC_URL')
      ?.replace(/\/+$/, '');
    const bucket = this.config.get<string>('MINIO_BUCKET');
    const accessKeyId = this.config.get<string>('MINIO_ACCESS_KEY');
    const secretAccessKey = this.config.get<string>('MINIO_SECRET_KEY');

    if (
      !endpoint ||
      !publicUrl ||
      !bucket ||
      !accessKeyId ||
      !secretAccessKey
    ) {
      throw new ServiceUnavailableException(
        'Le stockage MinIO des images n’est pas configuré',
      );
    }

    return { endpoint, publicUrl, bucket, accessKeyId, secretAccessKey };
  }

  private getClient(settings: MinioSettings) {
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

  private getObjectKey(
    objectUrl: string,
    settings: MinioSettings,
  ): string | null {
    const url = new URL(objectUrl);
    const publicUrl = new URL(settings.publicUrl);
    const prefix = `${publicUrl.pathname.replace(/\/+$/, '')}/${settings.bucket}/`;

    if (url.origin !== publicUrl.origin || !url.pathname.startsWith(prefix)) {
      return null;
    }

    const key = decodeURIComponent(url.pathname.slice(prefix.length));
    return key.startsWith('products/') ? key : null;
  }
}
