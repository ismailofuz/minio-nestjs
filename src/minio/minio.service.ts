import { Inject, Injectable, Logger, OnModuleInit } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Client } from 'minio';
import { Readable } from 'stream';
import { MINIO_CLIENT } from './minio.constants';

@Injectable()
export class MinioService implements OnModuleInit {
  private readonly logger = new Logger(MinioService.name);
  private bucket: string;

  constructor(
    @Inject(MINIO_CLIENT) private readonly client: Client,
    private readonly config: ConfigService,
  ) {
    this.bucket = this.config.getOrThrow<string>('MINIO_BUCKET');
  }

  async onModuleInit() {
    try {
      const exists = await this.client.bucketExists(this.bucket);
      if (!exists) {
        await this.client.makeBucket(this.bucket);
        this.logger.log(`Bucket "${this.bucket}" yaratildi`);
      }
    } catch (err) {
      this.logger.warn(
        `MinIO ga ulanib bo'lmadi — fayl operatsiyalari ishlamaydi. Sabab: ${(err as Error).message}`,
      );
    }
  }

  async upload(
    file: Express.Multer.File,
    objectName?: string,
  ): Promise<{ objectName: string; etag: string }> {
    const name = objectName ?? `${Date.now()}-${file.originalname}`;
    const result = await this.client.putObject(
      this.bucket,
      name,
      file.buffer,
      file.size,
      { 'Content-Type': file.mimetype },
    );
    return { objectName: name, etag: result.etag };
  }

  async getPresignedUrl(objectName: string, expiry = 3600): Promise<string> {
    return this.client.presignedGetObject(this.bucket, objectName, expiry);
  }

  async delete(objectName: string): Promise<void> {
    await this.client.removeObject(this.bucket, objectName);
  }

  async download(objectName: string): Promise<Readable> {
    return this.client.getObject(this.bucket, objectName);
  }

  async list(): Promise<string[]> {
    return new Promise((resolve, reject) => {
      const names: string[] = [];
      const stream = this.client.listObjects(this.bucket);
      stream.on('data', (obj) => obj.name && names.push(obj.name));
      stream.on('end', () => resolve(names));
      stream.on('error', reject);
    });
  }
}
