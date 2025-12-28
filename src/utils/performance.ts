export interface UploadMetrics {
  startTime: number;
  endTime?: number;
  sizeBytes: number;
  success: boolean;
  provider: string;
  duration?: number;
  speedBps?: number;
}

export interface PerformanceStats {
  totalUploads: number;
  successfulUploads: number;
  failedUploads: number;
  totalBytes: number;
  averageSpeedBps: number;
  averageDurationMs: number;
  queueLength: number;
  concurrentUploads: number;
}

export class PerformanceMonitor {
  private metrics: Map<string, UploadMetrics> = new Map();
  private stats: PerformanceStats = {
    totalUploads: 0,
    successfulUploads: 0,
    failedUploads: 0,
    totalBytes: 0,
    averageSpeedBps: 0,
    averageDurationMs: 0,
    queueLength: 0,
    concurrentUploads: 0
  };

  startUpload(key: string, sizeBytes: number, provider: string): void {
    this.metrics.set(key, {
      startTime: Date.now(),
      sizeBytes,
      provider,
      success: false
    });
    
    this.stats.totalUploads++;
  }

  endUpload(key: string, success: boolean): void {
    const metric = this.metrics.get(key);
    if (!metric) return;

    metric.endTime = Date.now();
    metric.success = success;
    metric.duration = metric.endTime - metric.startTime;
    
    if (metric.duration > 0) {
      metric.speedBps = (metric.sizeBytes / metric.duration) * 1000;
    }

    if (success) {
      this.stats.successfulUploads++;
      this.stats.totalBytes += metric.sizeBytes;
    } else {
      this.stats.failedUploads++;
    }

    this.updateAverages();
  }

  private updateAverages(): void {
    const successfulMetrics = Array.from(this.metrics.values())
      .filter(m => m.success && m.duration);
    
    if (successfulMetrics.length > 0) {
      const totalDuration = successfulMetrics.reduce((sum, m) => sum + m.duration!, 0);
      const totalSpeed = successfulMetrics.reduce((sum, m) => sum + m.speedBps!, 0);
      
      this.stats.averageDurationMs = totalDuration / successfulMetrics.length;
      this.stats.averageSpeedBps = totalSpeed / successfulMetrics.length;
    }
  }

  updateQueueStats(queueLength: number, concurrentUploads: number): void {
    this.stats.queueLength = queueLength;
    this.stats.concurrentUploads = concurrentUploads;
  }

  getStats(): PerformanceStats {
    return { ...this.stats };
  }

  getMetrics(): UploadMetrics[] {
    return Array.from(this.metrics.values());
  }

  reset(): void {
    this.metrics.clear();
    this.stats = {
      totalUploads: 0,
      successfulUploads: 0,
      failedUploads: 0,
      totalBytes: 0,
      averageSpeedBps: 0,
      averageDurationMs: 0,
      queueLength: 0,
      concurrentUploads: 0
    };
  }
}