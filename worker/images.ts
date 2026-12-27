import { HTTPException } from 'hono/http-exception';
import type { ImageStore } from './services';

/** Photo storage. Until R2 is switched on there is no bucket, and the site shows drawings instead. */
export function r2Images(bucket: R2Bucket | undefined): ImageStore {
  if (!bucket) {
    return {
      put: async () => { throw new HTTPException(503, { message: 'Photo storage is not switched on yet. The README explains how to turn on R2.' }); },
      get: async () => null,
      delete: async () => {},
    };
  }
  return {
    put: async (key, data, contentType) => { await bucket.put(key, data, { httpMetadata: { contentType } }); },
    get: async (key) => {
      const object = await bucket.get(key);
      return object && { body: object.body as unknown as ReadableStream, contentType: object.httpMetadata?.contentType ?? 'image/jpeg' };
    },
    delete: (keys) => bucket.delete(keys),
  };
}
