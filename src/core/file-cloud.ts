import { FileCloudConfig, UploadOptions, UploadResult, CloudProvider } from '../types';
import { FileCloudError } from '../utils/error-handler';
import { ProviderFactory } from './provider-factory';

export class FileCloud {
  private provider: CloudProvider;
  protected providerName: string;

  constructor(config: FileCloudConfig) {
    this.providerName = config.provider;
    this.provider = ProviderFactory.createProvider(config);
  }

  async upload(
    key: string,
    buffer: Buffer,
    options?: UploadOptions
  ): Promise<UploadResult> {
    this.assertKey(key);
    try {
      return await this.provider.upload(key, buffer, options);
    } catch (error) {
      throw this.wrapError(error);
    }
  }

  async delete(key: string): Promise<void> {
    this.assertKey(key);
    try {
      return await this.provider.delete(key);
    } catch (error) {
      throw this.wrapError(error);
    }
  }

  async getUrl(key: string): Promise<string> {
    this.assertKey(key);
    try {
      return await this.provider.getUrl(key);
    } catch (error) {
      throw this.wrapError(error);
    }
  }

  async uploadMultiple(
    files: Array<{ key: string; buffer: Buffer; options?: UploadOptions }>
  ): Promise<UploadResult[]> {
    return Promise.all(
      files.map((file) => this.upload(file.key, file.buffer, file.options))
    );
  }

  private assertKey(key: string): void {
    if (!key?.trim()) {
      throw new FileCloudError('Object key cannot be empty', this.providerName);
    }
  }

  private wrapError(error: unknown): FileCloudError {
    if (error instanceof FileCloudError) {
      return error;
    }

    const message = error instanceof Error ? error.message : String(error);
    const code =
      error instanceof Error && 'code' in error
        ? String((error as Error & { code: unknown }).code)
        : undefined;

    return new FileCloudError(message, this.providerName, code);
  }
}

export type { FileCloudConfig, UploadOptions, UploadResult };
