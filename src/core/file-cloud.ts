// Correct imports - only import from types
import { FileCloudConfig, UploadOptions, UploadResult, CloudProvider } from '../types';
import { ProviderFactory } from './provider-factory';

export class FileCloud {
  private provider: CloudProvider;

  constructor(config: FileCloudConfig) {
    this.provider = ProviderFactory.createProvider(config);
  }

  async upload(
    key: string, 
    buffer: Buffer, 
    options?: UploadOptions
  ): Promise<UploadResult> {
    return this.provider.upload(key, buffer, options);
  }

  async delete(key: string): Promise<void> {
    return this.provider.delete(key);
  }

  async getUrl(key: string): Promise<string> {
    return this.provider.getUrl(key);
  }

  async uploadMultiple(
    files: Array<{ key: string; buffer: Buffer; options?: UploadOptions }>
  ): Promise<UploadResult[]> {
    const results = await Promise.all(
      files.map(file => this.upload(file.key, file.buffer, file.options))
    );
    return results;
  }
}

// Export FileCloudConfig if needed in the same file
export type { FileCloudConfig, UploadOptions, UploadResult };