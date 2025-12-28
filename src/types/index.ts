export interface FileCloudConfig {
  provider: 's3' | 'r2' | 'supabase' | 'gcs' | 'azure';
  accessKey?: string;
  secretKey?: string;
  bucket: string;
  region?: string;
  endpoint?: string;
  projectId?: string; // For GCS
  accountName?: string; // For Azure
  url?: string; // For Supabase
  token?: string; // For Supabase
}

export interface UploadOptions {
  contentType?: string;
  metadata?: Record<string, string>;
  public?: boolean;
  cacheControl?: string;
}

export interface UploadResult {
  url: string;
  key: string;
  bucket: string;
  etag?: string;
  versionId?: string;
  size: number;
}

export interface CloudProvider {
  upload(
    key: string, 
    buffer: Buffer, 
    options?: UploadOptions
  ): Promise<UploadResult>;
  
  delete(key: string): Promise<void>;
  
  getUrl(key: string): Promise<string>;
}

export * from './provider.types';
export * from './config.types';