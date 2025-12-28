# file-cloud-sdk

Lightweight TypeScript SDK abstraction over multiple cloud file storage providers.

Structure:

- `src/providers` - individual provider implementations (S3, R2, Supabase, GCS, Azure)
- `src/types` - shared TypeScript types/interfaces
- `src/core` - core SDK classes and provider factory
- `src/utils` - utility helpers
- `tests` - test suites

Quick usage example:

```ts
import { FileCloud } from './src/core/file-cloud';

const cloud = new FileCloud('s3', { bucket: 'my-bucket', region: 'us-east-1' });
await cloud.upload('./local/file.png', 'uploads/file.png');
```

This repository contains only minimal stubs for providers. Replace provider internals with real SDK integrations as needed.
