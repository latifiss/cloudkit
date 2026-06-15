import { CloudProvider, FileCloudConfig, UploadOptions, UploadResult } from '../types';
import { S3Provider } from './s3-provider';

export class R2Provider implements CloudProvider {
  private s3: S3Provider;

  constructor(config: FileCloudConfig) {
    this.s3 = new S3Provider({
      ...config,
      region: config.region ?? 'auto',
    });
  }

  upload(key: string, buffer: Buffer, options?: UploadOptions): Promise<UploadResult> {
    return this.s3.upload(key, buffer, options);
  }

  delete(key: string): Promise<void> {
    return this.s3.delete(key);
  }

  getUrl(key: string): Promise<string> {
    return this.s3.getUrl(key);
  }
}
