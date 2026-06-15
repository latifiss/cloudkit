export interface FileCloudConfig {
  provider: 's3' | 'r2' | 'supabase' | 'gcs' | 'azure';
  accessKey?: string;
  secretKey?: string;
  bucket: string;
  region?: string;
  endpoint?: string;
  projectId?: string;
  accountName?: string;
  url?: string;
  token?: string;
}

export interface UploadOptions {
  contentType?: string;
  metadata?: Record<string, string>;
  public?: boolean;
  cacheControl?: string;
  onProgress?: (progress: UploadProgress) => void;
}

export interface UploadResult {
  url: string;
  key: string;
  bucket: string;
  etag?: string;
  versionId?: string;
  size: number;
}

export interface UploadProgress {
  key: string;
  loaded: number;
  total: number;
  percentage: number;
}
