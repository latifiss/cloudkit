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

  constructor() {
    this.reset();
  }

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

// Performance Reporter
export interface ReportOptions {
  format: 'json' | 'csv' | 'text';
  includeMetrics: boolean;
}

export class PerformanceReporter {
  static generateReport(stats: PerformanceStats, metrics?: UploadMetrics[]): string {
    const calculatePercentage = (part: number, total: number): string => {
      if (total === 0) return '0.00';
      return ((part / total) * 100).toFixed(2);
    };

    const formatBytes = (bytes: number): string => {
      const units = ['B', 'KB', 'MB', 'GB', 'TB'];
      let value = bytes;
      let unitIndex = 0;
      
      while (value >= 1024 && unitIndex < units.length - 1) {
        value /= 1024;
        unitIndex++;
      }
      
      return `${value.toFixed(2)} ${units[unitIndex]}`;
    };

    const generateMetricsTable = (metrics: UploadMetrics[]): string => {
      if (metrics.length === 0) return '';
      
      const tableRows = metrics.map(metric => 
        `  ${metric.provider.padEnd(10)} ${formatBytes(metric.sizeBytes).padEnd(10)} ${metric.duration?.toFixed(0).padEnd(6)}ms ${metric.speedBps ? formatBytes(metric.speedBps) + '/s' : 'N/A'.padEnd(10)} ${metric.success ? '✅' : '❌'}`
      ).join('\n');
      
      return `
📋 Detailed Metrics:
  Provider   Size       Time    Speed       Status
  ${'-'.repeat(50)}
${tableRows}
      `;
    };

    return `
📊 FileCloud Performance Report
===============================

📈 Summary Statistics:
• Total Uploads: ${stats.totalUploads}
• Successful: ${stats.successfulUploads} (${calculatePercentage(stats.successfulUploads, stats.totalUploads)}%)
• Failed: ${stats.failedUploads} (${calculatePercentage(stats.failedUploads, stats.totalUploads)}%)
• Total Data: ${formatBytes(stats.totalBytes)}
• Average Speed: ${formatBytes(stats.averageSpeedBps)}/s
• Average Duration: ${stats.averageDurationMs.toFixed(2)}ms
• Current Queue: ${stats.queueLength} files
• Concurrent Uploads: ${stats.concurrentUploads}

${metrics ? generateMetricsTable(metrics) : ''}
    `.trim();
  }
}