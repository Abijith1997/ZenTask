import { mkdir, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const rawName = process.argv.slice(2).join('_').trim();
if (!rawName) {
  console.error('Usage: npm run migration:create -- <migration_name>');
  process.exit(1);
}

const sanitized = rawName
  .toLowerCase()
  .replace(/[^a-z0-9_]+/g, '_')
  .replace(/^_+|_+$/g, '');

const now = new Date();
const pad = (n: number) => String(n).padStart(2, '0');
const timestamp = [
  now.getUTCFullYear(),
  pad(now.getUTCMonth() + 1),
  pad(now.getUTCDate()),
  pad(now.getUTCHours()),
  pad(now.getUTCMinutes()),
  pad(now.getUTCSeconds()),
].join('');

const currentDir = path.dirname(fileURLToPath(import.meta.url));
const migrationsDir = path.resolve(currentDir, '../../../../supabase/migrations');
const filename = `${timestamp}_${sanitized}.sql`;
const fullPath = path.join(migrationsDir, filename);

await mkdir(migrationsDir, { recursive: true });
await writeFile(
  fullPath,
  `-- Migration: ${filename}\n-- Created at: ${now.toISOString()}\n\n`,
  { flag: 'wx' },
);

console.log(`Created migration file: supabase/migrations/${filename}`);
