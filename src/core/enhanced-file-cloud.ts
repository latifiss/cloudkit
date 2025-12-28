import { FileCloud } from './file-cloud';
import { FileCloudConfig, UploadOptions, UploadResult } from '../types';
import { UploadQueue } from '../utils/performance/upload-queue';
import { PerformanceMonitor } from '../utils/performance/monitor';

export interface EnhancedUploadOptions extends UploadOptions {
  trackPerformance?: boolean;
  priority?: number;
}

export class EnhancedFileCloud extends FileCloud {
  private uploadQueue: UploadQueue;
  private performanceMonitor: PerformanceMonitor;
  private maxConcurrentUploads: number;

  constructor(config: FileCloudConfig, maxConcurrent: number = 5) {
    super(config);
    this.maxConcurrentUploads = maxConcurrent;
    this.uploadQueue = new UploadQueue(maxConcurrent);
    this.performanceMonitor = new PerformanceMonitor();
  }

  async upload(
    key: string, 
    buffer: Buffer, 
    options?: EnhancedUploadOptions
  ): Promise<UploadResult> {
    const trackPerformance = options?.trackPerformance ?? true;
    const priority = options?.priority || 0;
    
    if (trackPerformance) {
      this.performanceMonitor.startUpload(key, buffer.length, 'unknown'); // Provider would need to be tracked
    }

    try {
      const uploadTask = () => super.upload(key, buffer, options);
      const result = await this.uploadQueue.add(uploadTask, priority);
      
      if (trackPerformance) {
        this.performanceMonitor.endUpload(key, true);
      }
      
      return result;
    } catch (error) {
      if (trackPerformance) {
        this.performanceMonitor.endUpload(key, false);
      }
      throw error;
    }
  }

  async uploadMultiple(
    files: Array<{ key: string; buffer: Buffer; options?: EnhancedUploadOptions }>,
    parallel: boolean = true
  ): Promise<UploadResult[]> {
    if (!parallel) {
      const results: UploadResult[] = [];
      for (const file of files) {
        results.push(await this.upload(file.key, file.buffer, file.options));
      }
      return results;
    }

    const uploadPromises = files.map(file => 
      this.upload(file.key, file.buffer, file.options)
    );
    
    return Promise.all(uploadPromises);
  }

  getPerformanceStats() {
    this.performanceMonitor.updateQueueStats(
      this.uploadQueue.getQueueLength(),
      this.uploadQueue.getConcurrentUploads()
    );
    return this.performanceMonitor.getStats();
  }

  setMaxConcurrentUploads(max: number): void {
    this.maxConcurrentUploads = max;
    this.uploadQueue.setMaxConcurrent(max);
  }

  clearPerformanceData(): void {
    this.performanceMonitor.reset();
  }
}