// Main SDK exports
export { FileCloud } from './core/file-cloud';
export { EnhancedFileCloud } from './core/enhanced-file-cloud';

// Core types - re-export from their original locations
export type { 
  FileCloudConfig,
  UploadOptions,
  UploadResult,
  UploadProgress,
  CloudProvider 
} from './types';

// Enhanced types from enhanced-file-cloud
export type { EnhancedUploadOptions } from './core/enhanced-file-cloud';

// Performance types from monitor
export type { 
  PerformanceStats, 
  UploadMetrics,
  ReportOptions 
} from './utils/performance/monitor';

// Performance utilities
export { 
  UploadQueue,
  type UploadTask 
} from './utils/performance/upload-queue';
export { 
  PerformanceMonitor, 
  PerformanceReporter 
} from './utils/performance/monitor';

// Provider implementations (optional exports)
export { S3Provider } from './providers/s3-provider';
export { R2Provider } from './providers/r2-provider';
export { SupabaseProvider } from './providers/supabase-provider';
export { GCSProvider } from './providers/gcs-provider';
export { AzureProvider } from './providers/azure-provider';

// Provider factory
export { ProviderFactory } from './core/provider-factory';