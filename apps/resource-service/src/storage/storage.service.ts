import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import {
  S3Client,
  PutObjectCommand,
  HeadObjectCommand,
  CopyObjectCommand,
  GetObjectCommand,
  DeleteObjectCommand,
} from '@aws-sdk/client-s3';
import { getSignedUrl } from '@aws-sdk/s3-request-presigner';

@Injectable()
export class StorageService {
  private readonly client: S3Client;
  private readonly bucket: string;
  private readonly publicClient: S3Client;

  constructor(config: ConfigService) {
    this.bucket = config.getOrThrow<string>('S3_BUCKET');

    this.client = new S3Client({
      endpoint: config.getOrThrow<string>('S3_ENDPOINT'),
      region: config.getOrThrow<string>('S3_REGION'),
      forcePathStyle: true,
      credentials: {
        accessKeyId: config.getOrThrow<string>('RUSTFS_ACCESS_KEY'),
        secretAccessKey: config.getOrThrow<string>('RUSTFS_SECRET_KEY'),
      },
    });

    this.publicClient = new S3Client({
      endpoint: config.getOrThrow<string>('S3_PUBLIC_ENDPOINT'),
      region: config.getOrThrow<string>('S3_REGION'),
      forcePathStyle: true,
      requestChecksumCalculation: 'WHEN_REQUIRED',
      credentials: {
        accessKeyId: config.getOrThrow<string>('RUSTFS_ACCESS_KEY'),
        secretAccessKey: config.getOrThrow<string>('RUSTFS_SECRET_KEY'),
      },
    });
  }

  generateUploadUrl(objectKey: string, mimeType: string): Promise<string> {
    const command = new PutObjectCommand({
      Bucket: this.bucket,
      Key: objectKey,
      ContentType: mimeType,
    });

    return getSignedUrl(this.publicClient, command, {
      expiresIn: 300,
      signableHeaders: new Set(['content-type']),
    });
  }

  getBucket(): string {
    return this.bucket;
  }

  async getObjectMetadata(objectKey: string) {
    return this.client.send(
      new HeadObjectCommand({
        Bucket: this.bucket,
        Key: objectKey,
      }),
    );
  }

  async copyObject(
    sourceKey: string,
    destinationKey: string,
    etag: string,
  ): Promise<void> {
    await this.client.send(
      new CopyObjectCommand({
        Bucket: this.bucket,
        CopySource: `${this.bucket}/${sourceKey}`,
        CopySourceIfMatch: etag,
        Key: destinationKey,
      }),
    );
  }

  async hasPdfSignature(objectKey: string): Promise<boolean> {
    const response = await this.client.send(
      new GetObjectCommand({
        Bucket: this.bucket,
        Key: objectKey,
        Range: 'bytes=0-4',
      }),
    );

    const bytes = await response.Body?.transformToByteArray();

    if (!bytes) {
      return false;
    }

    return Buffer.from(bytes).toString('ascii') === '%PDF-';
  }

  generateDownloadUrl(
    objectKey: string,
    filename: string,
    expiresIn: number,
  ): Promise<string> {
    const encodedFilename = encodeURIComponent(filename)
      .replace(/'/g, '%27')
      .replace(/\(/g, '%28')
      .replace(/\)/g, '%29')
      .replace(/\*/g, '%2A');

    const command = new GetObjectCommand({
      Bucket: this.bucket,
      Key: objectKey,
      ResponseContentDisposition: `attachment; filename*=UTF-8''${encodedFilename}`,
      ResponseCacheControl: 'private, no-store',
    });

    return getSignedUrl(this.publicClient, command, {
      expiresIn,
    });
  }

  async deleteObject(bucket: string, objectKey: string): Promise<void> {
    await this.client.send(
      new DeleteObjectCommand({
        Bucket: bucket,
        Key: objectKey,
      }),
    );
  }
}
