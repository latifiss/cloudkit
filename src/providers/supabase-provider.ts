import { createClient, SupabaseClient } from '@supabase/supabase-js';
import { CloudProvider, FileCloudConfig, UploadOptions, UploadResult } from '../types';

export class SupabaseProvider implements CloudProvider {
  private supabase: SupabaseClient;
  private bucketName: string;

  constructor(config: FileCloudConfig) {
    this.supabase = createClient(config.url!, config.token!);
    this.bucketName = config.bucket;
  }

  async upload(key: string, buffer: Buffer, options?: UploadOptions): Promise<UploadResult> {
    const { error } = await this.supabase.storage.from(this.bucketName).upload(key, buffer, {
      contentType: options?.contentType,
      cacheControl: options?.cacheControl,
      upsert: true,
    });

    if (error) {
      throw error;
    }

    const {
      data: { publicUrl },
    } = this.supabase.storage.from(this.bucketName).getPublicUrl(key);

    return {
      url: publicUrl,
      key,
      bucket: this.bucketName,
      size: buffer.length,
    };
  }

  async getUrl(key: string): Promise<string> {
    const {
      data: { publicUrl },
    } = this.supabase.storage.from(this.bucketName).getPublicUrl(key);
    return publicUrl;
  }

  async delete(key: string): Promise<void> {
    const { error } = await this.supabase.storage.from(this.bucketName).remove([key]);

    if (error) {
      throw error;
    }
  }
}
