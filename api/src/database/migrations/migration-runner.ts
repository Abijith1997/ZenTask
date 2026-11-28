import { readdir, readFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import pg from 'pg';

const { Client } = pg;

interface MigrationFile {
  filename: string;
  version: string;
  name: string;
  fullPath: string;
}

const currentDir = path.dirname(fileURLToPath(import.meta.url));
const migrationsDir = path.resolve(currentDir, '../../../../supabase/migrations');

const parseMigrationFiles = async (): Promise<MigrationFile[]> => {
  const entries = await readdir(migrationsDir);
  return entries
    .filter((file) => file.endsWith('.sql'))
    .sort((a, b) => a.localeCompare(b))
    .map((filename) => {
      const match = /^(\d+)_(.+)\.sql$/.exec(filename);
      if (!match) {
        throw new Error(
          `Invalid migration filename "${filename}". Expected format: YYYYMMDDHHMMSS_description.sql`,
        );
      }
      return {
        filename,
        version: match[1],
        name: match[2],
        fullPath: path.join(migrationsDir, filename),
      };
    });
};

const buildPgClient = () => {
  const connectionString = process.env.DATABASE_URL;
  if (connectionString) {
    return new Client({
      connectionString,
      ssl: connectionString.includes('localhost')
        ? false
        : { rejectUnauthorized: false },
    });
  }

  const host = process.env.DB_HOST;
  const port = Number(process.env.DB_PORT ?? 5432);
  const database = process.env.DB_DATABASE ?? 'postgres';
  const user = process.env.DB_USER ?? 'postgres';
  const password = process.env.DB_PASSWORD ?? '';

  if (!host) {
    throw new Error(
      'Missing DATABASE_URL or DB_HOST in api/.env for running SQL migrations.',
    );
  }

  return new Client({
    host,
    port,
    database,
    user,
    password,
    ssl: host === 'localhost' || host === '127.0.0.1'
      ? false
      : { rejectUnauthorized: false },
  });
};

async function main() {
  const statusOnly = process.argv.includes('--status');
  const files = await parseMigrationFiles();

  const client = buildPgClient();
  await client.connect();

  try {
    await client.query('CREATE SCHEMA IF NOT EXISTS supabase_migrations;');
    await client.query(`
      CREATE TABLE IF NOT EXISTS supabase_migrations.schema_migrations (
        version text NOT NULL PRIMARY KEY,
        statements text[],
        name text
      );
    `);

    const { rows } = await client.query<{ version: string; name: string | null }>(
      'SELECT version, name FROM supabase_migrations.schema_migrations ORDER BY version ASC;',
    );
    const appliedVersions = new Set(rows.map((r) => r.version));

    if (statusOnly) {
      console.log('Migration Status:');
      for (const file of files) {
        const state = appliedVersions.has(file.version) ? 'APPLIED' : 'PENDING';
        console.log(`  [${state}] ${file.filename}`);
      }
      return;
    }

    const pending = files.filter((f) => !appliedVersions.has(f.version));
    if (pending.length === 0) {
      console.log('All SQL migrations are already up to date.');
      return;
    }

    for (const migration of pending) {
      const sql = await readFile(migration.fullPath, 'utf8');
      console.log(`Applying migration: ${migration.filename}...`);
      await client.query('BEGIN');
      try {
        await client.query(sql);
        await client.query(
          `INSERT INTO supabase_migrations.schema_migrations (version, statements, name)
           VALUES ($1, $2, $3)
           ON CONFLICT (version) DO NOTHING;`,
          [migration.version, [sql], migration.name],
        );
        await client.query('COMMIT');
        console.log(`  Applied ${migration.filename}`);
      } catch (err) {
        await client.query('ROLLBACK');
        throw err;
      }
    }

    console.log(`Successfully applied ${pending.length} migration(s).`);
  } finally {
    await client.end();
  }
}

await main();
