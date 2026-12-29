'use client';
import { MAX_PHOTO_BYTES, PHOTO_TYPES } from '@/lib/photo-limits';

/** Stops an oversized file before it is sent; the server checks again. */
export function PhotoInput({ tooBig }: { tooBig: string }) {
  return (
    <input type="file" name="photo" accept={PHOTO_TYPES.join(',')} required className="field"
      onChange={(e) => e.target.setCustomValidity((e.target.files?.[0]?.size ?? 0) > MAX_PHOTO_BYTES ? tooBig : '')} />
  );
}
