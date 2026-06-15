import {
  BlobServiceClient,
  BlobSASPermissions,
  StorageSharedKeyCredential,
  generateBlobSASQueryParameters,
} from '@azure/storage-blob';
import { CloudProvider, FileCloudConfig, UploadOptions, UploadResult } from '../types';

export class AzureProvider implements CloudProvider {
  private blobServiceClient: BlobServiceClient;
  private containerName: string;
  private accountName: string;
  private credential: StorageSharedKeyCredential;

  constructor(config: FileCloudConfig) {
    this.accountName = config.accountName!;
    this.containerName = config.bucket;
    this.credential = new StorageSharedKeyCredential(
      this.accountName,
      config.accessKey!
    );
    this.blobServiceClient = new BlobServiceClient(
      `https://${this.accountName}.blob.core.windows.net`,
      this.credential
    );
  }

  async upload(key: string, buffer: Buffer, options?: UploadOptions): Promise<UploadResult> {
    const blockBlobClient = this.blobServiceClient
      .getContainerClient(this.containerName)
      .getBlockBlobClient(key);

    const response = await blockBlobClient.upload(buffer, buffer.length, {
      blobHTTPHeaders: {
        blobContentType: options?.contentType,
        blobCacheControl: options?.cacheControl,
      },
      metadata: options?.metadata,
    });

    return {
      url: blockBlobClient.url,
      key,
      bucket: this.containerName,
      etag: response.etag,
      size: buffer.length,
    };
  }

  async getUrl(key: string): Promise<string> {
    const blockBlobClient = this.blobServiceClient
      .getContainerClient(this.containerName)
      .getBlockBlobClient(key);

    const expiresOn = new Date(Date.now() + 3600 * 1000);
    const sasToken = generateBlobSASQueryParameters(
      {
        containerName: this.containerName,
        blobName: key,
        permissions: BlobSASPermissions.parse('r'),
        expiresOn,
      },
      this.credential
    ).toString();

    return `${blockBlobClient.url}?${sasToken}`;
  }

  async delete(key: string): Promise<void> {
    await this.blobServiceClient
      .getContainerClient(this.containerName)
      .getBlockBlobClient(key)
      .delete();
  }
}
