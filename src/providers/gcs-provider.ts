import { Storage } from '@google-cloud/storage';
import { FileCloudConfig, UploadOptions, UploadResult } from '../types';

export class GCSProvider {
  private storage: Storage;
  private bucketName: string;

  constructor(config: FileCloudConfig) {
    this.storage = new Storage({
      projectId: config.projectId,
      credentials: config.accessKey && config.secretKey ? {
        client_email: config.accessKey,
        private_key: config.secretKey
      } : undefined
    });
    this.bucketName = config.bucket;
  }

  async upload(key: string, buffer: Buffer, options?: UploadOptions): Promise<UploadResult> {
    const bucket = this.storage.bucket(this.bucketName);
    const file = bucket.file(key);

    // Using stream approach as shown in search results[citation:9]
    const writeStream = file.createWriteStream({
      metadata: {
        contentType: options?.contentType,
        metadata: options?.metadata,
        cacheControl: options?.cacheControl
      }
    });

    return new Promise((resolve, reject) => {
      writeStream
        .on('error', reject)
        .on('finish', async () => {
          const [metadata] = await file.getMetadata();
          resolve({
            url: `https://storage.googleapis.com/${this.bucketName}/${key}`,
            key,
            bucket: this.bucketName,
            etag: metadata.etag,
            size: buffer.length
          });
        })
        .end(buffer);
    });
  }

  async getUrl(key: string): Promise<string> {
    const file = this.storage.bucket(this.bucketName).file(key);
    const [url] = await file.getSignedUrl({
      action: 'read',
      expires: Date.now() + 3600 * 1000
    });
    return url;
  }

  async delete(key: string): Promise<void> {
    await this.storage.bucket(this.bucketName).file(key).delete();
  }
}