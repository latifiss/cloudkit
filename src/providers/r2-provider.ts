import { IStorageProvider, ProviderOptions, UploadResult } from '../types';

export class R2Provider implements IStorageProvider {
  constructor(private opts: ProviderOptions) {}

  async upload(filePath: string, destination: string): Promise<UploadResult> {
    return { url: `r2://${this.opts.bucket}/${destination}`, key: destination };
  }

  async delete(key: string): Promise<void> {}

  async getUrl(key: string): Promise<string> {
    return `https://r2.cloudflarestorage.com/${this.opts.bucket}/${key}`;
  }
}
