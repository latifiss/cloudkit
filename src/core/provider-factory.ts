import { FileCloudConfig, CloudProvider } from '../types';
import { validateConfig } from '../utils/config-validator';
import { S3Provider } from '../providers/s3-provider';
import { R2Provider } from '../providers/r2-provider';
import { SupabaseProvider } from '../providers/supabase-provider';
import { GCSProvider } from '../providers/gcs-provider';
import { AzureProvider } from '../providers/azure-provider';

export class ProviderFactory {
  static createProvider(config: FileCloudConfig): CloudProvider {
    validateConfig(config);

    switch (config.provider) {
      case 's3':
        return new S3Provider(config);
      case 'r2':
        return new R2Provider(config);
      case 'supabase':
        return new SupabaseProvider(config);
      case 'gcs':
        return new GCSProvider(config);
      case 'azure':
        return new AzureProvider(config);
      default:
        throw new Error(`Unsupported provider: ${config.provider}`);
    }
  }
}
