import {
  S3Client,
  PutObjectCommand,
  GetObjectCommand,
  DeleteObjectCommand,
  ObjectCannedACL,
} from '@aws-sdk/client-s3';
import { getSignedUrl } from '@aws-sdk/s3-request-presigner';
import { CloudProvider, FileCloudConfig, UploadOptions, UploadResult } from '../types';

export class S3Provider implements CloudProvider {
  private client: S3Client;
  private bucket: string;
  private region: string;
  private endpoint?: string;

  constructor(config: FileCloudConfig) {
    this.region = config.region || 'us-east-1';
    this.endpoint = config.endpoint;
    this.client = new S3Client({
      region: this.region,
      credentials: {
        accessKeyId: config.accessKey!,
        secretAccessKey: config.secretKey!,
      },
      endpoint: this.endpoint,
      forcePathStyle: Boolean(this.endpoint),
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
      CacheControl: options?.cacheControl,
      ACL: options?.public ? ObjectCannedACL.public_read : undefined,
    });

    const result = await this.client.send(command);

    return {
      url: this.buildObjectUrl(key),
      key,
      bucket: this.bucket,
      etag: result.ETag,
      versionId: result.VersionId,
      size: buffer.length,
    };
  }

  async getUrl(key: string): Promise<string> {
    const command = new GetObjectCommand({
      Bucket: this.bucket,
      Key: key,
    });
    return getSignedUrl(this.client, command, { expiresIn: 3600 });
  }

  async delete(key: string): Promise<void> {
    const command = new DeleteObjectCommand({
      Bucket: this.bucket,
      Key: key,
    });
    await this.client.send(command);
  }

  private buildObjectUrl(key: string): string {
    const encodedKey = key.split('/').map(encodeURIComponent).join('/');

    if (this.endpoint) {
      const base = this.endpoint.replace(/\/$/, '');
      return `${base}/${this.bucket}/${encodedKey}`;
    }

    if (this.region === 'us-east-1') {
      return `https://${this.bucket}.s3.amazonaws.com/${encodedKey}`;
    }

    return `https://${this.bucket}.s3.${this.region}.amazonaws.com/${encodedKey}`;
  }
}
