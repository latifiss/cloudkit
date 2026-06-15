import { FileCloudConfig } from '../types';

export function validateConfig(config: FileCloudConfig): void {
  if (!config.bucket?.trim()) {
    throw new Error('bucket is required');
  }

  switch (config.provider) {
    case 's3':
      if (!config.accessKey?.trim() || !config.secretKey?.trim()) {
        throw new Error('s3 requires accessKey and secretKey');
      }
      break;
    case 'r2':
      if (!config.accessKey?.trim() || !config.secretKey?.trim()) {
        throw new Error('r2 requires accessKey and secretKey');
      }
      if (!config.endpoint?.trim()) {
        throw new Error('r2 requires endpoint');
      }
      break;
    case 'supabase':
      if (!config.url?.trim() || !config.token?.trim()) {
        throw new Error('supabase requires url and token');
      }
      break;
    case 'gcs':
      if (!config.projectId?.trim()) {
        throw new Error('gcs requires projectId');
      }
      break;
    case 'azure':
      if (!config.accountName?.trim() || !config.accessKey?.trim()) {
        throw new Error('azure requires accountName and accessKey');
      }
      break;
    default:
      throw new Error(`Unsupported provider: ${(config as FileCloudConfig).provider}`);
  }
}
