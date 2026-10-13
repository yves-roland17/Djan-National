import {
  DeleteObjectCommand,
  PutObjectCommand,
  S3Client,
} from '@aws-sdk/client-s3';
import { ConfigService } from '@nestjs/config';
import { ProductImageStorageService } from './product-image-storage.service.js';

describe('ProductImageStorageService', () => {
  const configValues: Record<string, string> = {
    MINIO_ENDPOINT: 'http://minio:9000',
    MINIO_PUBLIC_URL: 'https://images.example.com',
    MINIO_BUCKET: 'djan-products',
    MINIO_ACCESS_KEY: 'test-access-key',
    MINIO_SECRET_KEY: 'test-secret-key',
  };
  const config = {
    get: vi.fn((key: string) => configValues[key]),
  } as unknown as ConfigService;
  const service = new ProductImageStorageService(config);

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('uploads image bytes and returns a public URL', async () => {
    const send = vi
      .spyOn(S3Client.prototype, 'send')
      .mockResolvedValue({} as never);
    const file = {
      buffer: Buffer.from('image-bytes'),
      mimetype: 'image/webp',
      size: 11,
    } as Express.Multer.File;

    const url = await service.upload(file);

    expect(url).toMatch(
      /^https:\/\/images\.example\.com\/djan-products\/products\/[0-9a-f-]+\.webp$/,
    );
    expect(send).toHaveBeenCalledOnce();
    const command = send.mock.calls[0][0] as PutObjectCommand;
    expect(command).toBeInstanceOf(PutObjectCommand);
    expect(command.input).toMatchObject({
      Bucket: 'djan-products',
      Body: file.buffer,
      ContentType: 'image/webp',
    });
  });

  it('deletes only objects belonging to the configured product bucket', async () => {
    const send = vi
      .spyOn(S3Client.prototype, 'send')
      .mockResolvedValue({} as never);

    await service.delete(
      'https://images.example.com/djan-products/products/photo.jpg',
    );

    expect(send).toHaveBeenCalledOnce();
    const command = send.mock.calls[0][0] as DeleteObjectCommand;
    expect(command).toBeInstanceOf(DeleteObjectCommand);
    expect(command.input).toEqual({
      Bucket: 'djan-products',
      Key: 'products/photo.jpg',
    });

    await service.delete('https://other.example.com/photo.jpg');
    expect(send).toHaveBeenCalledOnce();
  });
});
