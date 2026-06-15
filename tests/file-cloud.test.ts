import { FileCloud } from '../src/core/file-cloud';
import { FileCloudError } from '../src/utils/error-handler';

describe('FileCloud SDK', () => {
  let sdk: FileCloud;

  beforeEach(() => {
    sdk = new FileCloud({
      provider: 's3',
      accessKey: 'test-key',
      secretKey: 'test-secret',
      bucket: 'test-bucket',
      region: 'us-east-1',
    });
  });

  test('rejects empty upload keys', async () => {
    const mockBuffer = Buffer.from('test');

    await expect(sdk.upload('', mockBuffer)).rejects.toThrow(FileCloudError);
    await expect(sdk.upload('   ', mockBuffer)).rejects.toThrow(FileCloudError);
  });

  test('rejects missing credentials at construction', () => {
    expect(
      () =>
        new FileCloud({
          provider: 's3',
          bucket: 'test-bucket',
        })
    ).toThrow('s3 requires accessKey and secretKey');
  });
});
