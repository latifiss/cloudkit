import { FileCloud } from '../src/core/file-cloud';

describe('FileCloud SDK', () => {
  let sdk: FileCloud;

  beforeEach(() => {
    sdk = new FileCloud({
      provider: 's3',
      accessKey: 'test-key',
      secretKey: 'test-secret',
      bucket: 'test-bucket',
      region: 'us-east-1'
    });
  });

  test('should upload file successfully', async () => {
    const mockBuffer = Buffer.from('test content');
    const result = await sdk.upload('test.txt', mockBuffer);
    
    expect(result.key).toBe('test.txt');
    expect(result.bucket).toBe('test-bucket');
    expect(result.size).toBe(mockBuffer.length);
  });

  test('should handle upload errors', async () => {
    const mockBuffer = Buffer.from('test');
    
    await expect(sdk.upload('', mockBuffer))
      .rejects
      .toThrow();
  });
});