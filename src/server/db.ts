import "server-only";
import pg from "pg";

/** The public site works without a database; the admin and the contact form need one. */
export const hasDatabase = () => Boolean(process.env.DATABASE_URL);

const store = globalThis as { pool?: pg.Pool };

export async function query<T extends pg.QueryResultRow = pg.QueryResultRow>(sql: string, values: unknown[] = []) {
  if (!hasDatabase()) throw new Error("No database is configured");
  store.pool ??= new pg.Pool({ connectionString: process.env.DATABASE_URL, max: Number(process.env.DATABASE_POOL_MAX) || 5 });
  return (await store.pool.query<T>(sql, values)).rows;
}
