import { diskStorage } from 'multer';
import { extname, join } from 'path';
import { randomBytes } from 'crypto';

/**
 * Files are written to <cwd>/uploads and served back as /api/uploads/<file>.
 * The /api prefix is what the Next.js dev proxy forwards to the NestJS backend,
 * where main.ts exposes the same folder as static assets under /uploads.
 */
export const UPLOADS_DIR = join(process.cwd(), 'uploads');

export const PUBLIC_UPLOADS_PREFIX = '/api/uploads';

export const uploadStorage = diskStorage({
  destination: UPLOADS_DIR,
  filename: (_req, file, cb) => {
    const unique = `${Date.now()}-${randomBytes(4).toString('hex')}`;
    cb(null, `${unique}${extname(file.originalname)}`);
  },
});

export function publicUrl(filename: string): string {
  return `${PUBLIC_UPLOADS_PREFIX}/${filename}`;
}

// Decode original filenames that arrive latin1-encoded (e.g. Cyrillic names).
export function decodeOriginalName(name: string): string {
  try {
    return Buffer.from(name, 'latin1').toString('utf8');
  } catch {
    return name;
  }
}
