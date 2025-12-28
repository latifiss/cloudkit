export interface UploadTask<T = any> {
  task: () => Promise<T>;
  resolve: (value: T) => void;
  reject: (reason?: any) => void;
  priority?: number;
}

export class UploadQueue {
  private queue: UploadTask[] = [];
  private concurrentUploads = 0;
  private maxConcurrent: number;
  private isProcessing = false;

  constructor(maxConcurrent: number = 5) {
    this.maxConcurrent = maxConcurrent;
  }

  async add<T>(uploadTask: () => Promise<T>, priority: number = 0): Promise<T> {
    return new Promise<T>((resolve, reject) => {
      const task: UploadTask<T> = {
        task: uploadTask,
        resolve,
        reject,
        priority
      };
      
      this.queue.push(task);
      this.queue.sort((a, b) => (b.priority || 0) - (a.priority || 0));
      
      this.processQueue();
    });
  }

  private async processQueue(): Promise<void> {
    if (this.isProcessing || this.queue.length === 0) return;
    
    this.isProcessing = true;
    
    while (this.queue.length > 0 && this.concurrentUploads < this.maxConcurrent) {
      const nextTask = this.queue.shift();
      if (!nextTask) break;

      this.concurrentUploads++;
      
      nextTask.task()
        .then(result => nextTask.resolve(result))
        .catch(error => nextTask.reject(error))
        .finally(() => {
          this.concurrentUploads--;
          this.processQueue();
        });
    }
    
    this.isProcessing = false;
  }

  getQueueLength(): number {
    return this.queue.length;
  }

  getConcurrentUploads(): number {
    return this.concurrentUploads;
  }

  clearQueue(): void {
    this.queue = [];
  }

  setMaxConcurrent(max: number): void {
    this.maxConcurrent = max;
    this.processQueue();
  }
}

// Export types