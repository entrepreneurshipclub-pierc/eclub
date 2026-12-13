import fs from 'fs';
import path from 'path';
import sharp from 'sharp';
import dotenv from 'dotenv';
import { createClient } from '@supabase/supabase-js';

dotenv.config();

const supabaseUrl = process.env.VITE_SUPABASE_URL || process.env.SUPABASE_URL;
const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!supabaseUrl || !serviceKey) {
  console.error('Missing VITE_SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY in environment.');
  process.exit(1);
}

const supabase = createClient(supabaseUrl, serviceKey);

const BUCKET = 'landing-media';
const SCAN_DIRS = [
  { dir: path.resolve('src/assets'), prefix: 'assets' },
  { dir: path.resolve('public'), prefix: 'public' },
];
const MANIFEST_PATH = path.resolve('src/cdnManifest.json');

const IMAGE_EXTS = new Set(['.png', '.jpg', '.jpeg', '.webp']);
const VIDEO_EXTS = new Set(['.mp4', '.webm', '.mov']);

function walkDir(dir) {
  if (!fs.existsSync(dir)) return [];
  let results = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      results = results.concat(walkDir(full));
    } else {
      results.push(full);
    }
  }
  return results;
}

async function main() {
  await supabase.storage.createBucket(BUCKET, { public: true }).catch(() => {});
  const manifest = {};

  for (const { dir, prefix } of SCAN_DIRS) {
    const files = walkDir(dir);

    for (const filePath of files) {
      const ext = path.extname(filePath).toLowerCase();
      const rel = path.relative(dir, filePath).replace(/\\/g, '/');
      const lookupKey = prefix === 'public' ? `/${rel}` : `assets/${rel}`;

      if (IMAGE_EXTS.has(ext)) {
        const webpBuffer = await sharp(filePath)
          .resize({ width: 1600, withoutEnlargement: true })
          .webp({ quality: 82 })
          .toBuffer();

        const storagePath = `${prefix}/${rel.replace(/\.[^.]+$/, '.webp')}`;
        const { error } = await supabase.storage
          .from(BUCKET)
          .upload(storagePath, webpBuffer, {
            contentType: 'image/webp',
            cacheControl: '31536000',
            upsert: true,
          });

        if (error) {
          console.error(`Error uploading ${rel}:`, error.message);
          continue;
        }

        const { data } = supabase.storage.from(BUCKET).getPublicUrl(storagePath);
        manifest[lookupKey] = data.publicUrl;
        manifest[path.basename(filePath)] = data.publicUrl;
        console.log(`[IMG -> WebP CDN] ${lookupKey} -> ${data.publicUrl}`);
      } else if (VIDEO_EXTS.has(ext)) {
        const videoBuffer = fs.readFileSync(filePath);
        const storagePath = `${prefix}/${rel}`;
        const contentType = ext === '.webm' ? 'video/webm' : 'video/mp4';

        const { error } = await supabase.storage
          .from(BUCKET)
          .upload(storagePath, videoBuffer, {
            contentType,
            cacheControl: '31536000',
            upsert: true,
          });

        if (error) {
          console.error(`Error uploading ${rel}:`, error.message);
          continue;
        }

        const { data } = supabase.storage.from(BUCKET).getPublicUrl(storagePath);
        manifest[lookupKey] = data.publicUrl;
        manifest[path.basename(filePath)] = data.publicUrl;
        console.log(`[VID -> CDN]      ${lookupKey} -> ${data.publicUrl}`);
      }
    }
  }

  fs.writeFileSync(MANIFEST_PATH, JSON.stringify(manifest, null, 2));
  console.log(`\nSaved ${Object.keys(manifest).length} entries to ${MANIFEST_PATH}`);
}

main();