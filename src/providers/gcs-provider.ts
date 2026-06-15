import { Storage } from '@google-cloud/storage';
import { CloudProvider, FileCloudConfig, UploadOptions, UploadResult } from '../types';

export class GCSProvider implements CloudProvider {
  private storage: Storage;
  private bucketName: string;

  constructor(config: FileCloudConfig) {
    this.storage = new Storage({
      projectId: config.projectId,
      credentials:
        config.accessKey && config.secretKey
          ? {
              client_email: config.accessKey,
              private_key: config.secretKey.replace(/\\n/g, '\n'),
            }
          : undefined,
    });
    this.bucketName = config.bucket;
  }

  async upload(key: string, buffer: Buffer, options?: UploadOptions): Promise<UploadResult> {
    const file = this.storage.bucket(this.bucketName).file(key);

    await file.save(buffer, {
      contentType: options?.contentType,
      metadata: options?.metadata,
      resumable: false,
      gzip: false,
    });

    if (options?.cacheControl) {
      await file.setMetadata({ cacheControl: options.cacheControl });
    }

    if (options?.public) {
      await file.makePublic();
    }

    const [metadata] = await file.getMetadata();

    return {
      url: `https://storage.googleapis.com/${this.bucketName}/${key}`,
      key,
      bucket: this.bucketName,
      etag: metadata.etag,
      size: buffer.length,
    };
  }

  async getUrl(key: string): Promise<string> {
    const file = this.storage.bucket(this.bucketName).file(key);
    const [url] = await file.getSignedUrl({
      action: 'read',
      expires: Date.now() + 3600 * 1000,
    });
    return url;
  }

  async delete(key: string): Promise<void> {
    await this.storage.bucket(this.bucketName).file(key).delete();
  }
}
