import { Readable } from 'stream';
import { UploadOptions, UploadResult } from './config.types';

export interface CloudProvider {
  upload(
    key: string, 
    buffer: Buffer, 
    options?: UploadOptions
  ): Promise<UploadResult>;
  
  delete(key: string): Promise<void>;
  
  getUrl(key: string): Promise<string>;
  
  uploadStream?(
    key: string,
    stream: Readable,
    options?: UploadOptions
  ): Promise<UploadResult>;
}