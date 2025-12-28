import { IStorageProvider, ProviderOptions, UploadResult } from '../types';

export class AzureProvider implements IStorageProvider {
  constructor(private opts: ProviderOptions) {}

  async upload(filePath: string, destination: string): Promise<UploadResult> {
    return { url: `azure://${this.opts.bucket}/${destination}`, key: destination };
  }

  async delete(key: string): Promise<void> {}

  async getUrl(key: string): Promise<string> {
    return `https://${this.opts.bucket}.blob.core.windows.net/${destination}`;
  }
}
