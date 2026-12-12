// Durable storage for the floor (Supabase Postgres). The floor state is one JSON snapshot (single Render instance);
// photo bytes live in their own table. Without DATABASE_URL (local dev) everything stays in memory.
import { Pool } from 'pg'

const g = globalThis as unknown as { __evzPool?: Pool | null; __evzInit?: Promise<void>; __evzMemPhotos?: Map<string, Buffer> }
const memPhotos = (g.__evzMemPhotos ??= new Map())

function pool() {
  if (g.__evzPool !== undefined) return g.__evzPool
  const raw = process.env.DATABASE_URL
  if (!raw) return (g.__evzPool = null)
  const u = new URL(raw)
  g.__evzPool = new Pool({
    host: process.env.DB_HOSTADDR || u.hostname,
    port: Number(u.port || 5432),
    user: decodeURIComponent(u.username),
    password: decodeURIComponent(u.password),
    database: u.pathname.slice(1) || 'postgres',
    ssl: { rejectUnauthorized: false },
    max: 3,
    idleTimeoutMillis: 30_000,
  })
  return g.__evzPool
}

export const hasDb = () => !!pool()

async function init() {
  const p = pool()
  if (!p) return
  g.__evzInit ??= (async () => {
    await p.query(`CREATE TABLE IF NOT EXISTS evenzo_state (id int PRIMARY KEY, data jsonb NOT NULL, updated_at timestamptz NOT NULL DEFAULT now());
      CREATE TABLE IF NOT EXISTS evenzo_photos (id text PRIMARY KEY, data bytea NOT NULL, created_at timestamptz NOT NULL DEFAULT now());`)
  })().catch((e) => { g.__evzInit = undefined; throw e })
  await g.__evzInit
}

export async function loadState(): Promise<unknown | null> {
  const p = pool()
  if (!p) return null
  await init()
  const r = await p.query('SELECT data FROM evenzo_state WHERE id = 1')
  return r.rows[0]?.data ?? null
}

export async function saveState(data: unknown) {
  const p = pool()
  if (!p) return
  await init()
  await p.query('INSERT INTO evenzo_state (id, data, updated_at) VALUES (1, $1, now()) ON CONFLICT (id) DO UPDATE SET data = EXCLUDED.data, updated_at = now()', [JSON.stringify(data)])
}

export async function putPhoto(id: string, buf: Buffer) {
  const p = pool()
  if (!p) { memPhotos.set(id, buf); return }
  await init()
  await p.query('INSERT INTO evenzo_photos (id, data) VALUES ($1, $2) ON CONFLICT (id) DO NOTHING', [id, buf])
}

export async function getPhoto(id: string): Promise<Buffer | null> {
  const p = pool()
  if (!p) return memPhotos.get(id) ?? null
  await init()
  const r = await p.query('SELECT data FROM evenzo_photos WHERE id = $1', [id])
  return r.rows[0]?.data ?? null
}
