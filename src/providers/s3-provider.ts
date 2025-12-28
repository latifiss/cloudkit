import { S3Client, PutObjectCommand, DeleteObjectCommand } from '@aws-sdk/client-s3';
import { getSignedUrl } from '@aws-sdk/s3-request-presigner';
import { FileCloudConfig, UploadOptions, UploadResult } from '../types';

export class S3Provider {
  private client: S3Client;
  private bucket: string;

  constructor(config: FileCloudConfig) {
    this.client = new S3Client({
      region: config.region || 'us-east-1',
      credentials: {
        accessKeyId: config.accessKey!,
        secretAccessKey: config.secretKey!
      },
      endpoint: config.endpoint
    });
    this.bucket = config.bucket;
  }

  async upload(key: string, buffer: Buffer, options?: UploadOptions): Promise<UploadResult> {
    const command = new PutObjectCommand({
      Bucket: this.bucket,
      Key: key,
      Body: buffer,
      ContentType: options?.contentType,
      Metadata: options?.metadata,
      CacheControl: options?.cacheControl
    });

    const result = await this.client.send(command);
    
    return {
      url: `https://${this.bucket}.s3.${this.client.config.region}.amazonaws.com/${key}`,
      key,
      bucket: this.bucket,
      etag: result.ETag,
      versionId: result.VersionId,
      size: buffer.length
    };
  }

  async getUrl(key: string): Promise<string> {
    const command = new PutObjectCommand({
      Bucket: this.bucket,
      Key: key
    });
    return getSignedUrl(this.client, command, { expiresIn: 3600 });
  }

  async delete(key: string): Promise<void> {
    const command = new DeleteObjectCommand({
      Bucket: this.bucket,
      Key: key
    });
    await this.client.send(command);
  }
}