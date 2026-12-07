import {
  DeleteObjectCommand,
  PutObjectCommand,
  S3Client,
} from '@aws-sdk/client-s3';
import { randomUUID } from 'node:crypto';
import { config } from './config.js';
import { HttpError } from './errors.js';

const extensions: Record<string, string> = {
  'image/jpeg': '.jpg',
  'image/png': '.png',
  'image/webp': '.webp',
  'image/gif': '.gif',
};
let client: S3Client | undefined;

function settings() {
  const { endpoint, publicUrl, publicPathStyle, bucket, accessKey, secretKey } =
    config.minio;
  if (!endpoint || !publicUrl || !bucket || !accessKey || !secretKey)
    throw new HttpError(
      503,
      'Le stockage MinIO des images n’est pas configuré',
    );
  return { endpoint, publicUrl, publicPathStyle, bucket, accessKey, secretKey };
}

export async function uploadImage(file: Express.Multer.File) {
  const extension = extensions[file.mimetype];
  if (!extension)
    throw new HttpError(
      400,
      'Format image non pris en charge. Utilisez JPEG, PNG, WebP ou GIF.',
    );
  const value = settings();
  client ??= new S3Client({
    endpoint: value.endpoint,
    region: 'us-east-1',
    forcePathStyle: true,
    credentials: {
      accessKeyId: value.accessKey,
      secretAccessKey: value.secretKey,
    },
  });
  const key = `products/${randomUUID()}${extension}`;
  await client.send(
    new PutObjectCommand({
      Bucket: value.bucket,
      Key: key,
      Body: file.buffer,
      ContentLength: file.size,
      ContentType: file.mimetype,
      CacheControl: 'public, max-age=31536000, immutable',
    }),
  );
  return value.publicPathStyle
    ? `${value.publicUrl}/${value.bucket}/${key}`
    : `${value.publicUrl}/${key}`;
}

export async function deleteImage(objectUrl: string) {
  const value = settings();
  const url = new URL(objectUrl);
  const publicUrl = new URL(value.publicUrl);
  const basePath = publicUrl.pathname.replace(/\/+$/, '');
  const prefix = value.publicPathStyle
    ? `${basePath}/${value.bucket}/`
    : `${basePath}/`;
  if (url.origin !== publicUrl.origin || !url.pathname.startsWith(prefix))
    return;
  const key = decodeURIComponent(url.pathname.slice(prefix.length));
  if (!key.startsWith('products/')) return;
  client ??= new S3Client({
    endpoint: value.endpoint,
    region: 'us-east-1',
    forcePathStyle: true,
    credentials: {
      accessKeyId: value.accessKey,
      secretAccessKey: value.secretKey,
    },
  });
  await client.send(
    new DeleteObjectCommand({ Bucket: value.bucket, Key: key }),
  );
}
