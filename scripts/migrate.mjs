// Creates and updates the database tables. Runs by itself before every build, or by hand: npm run db:migrate
import { readFile } from "node:fs/promises";
import pg from "pg";

// The website builds and opens without a database.
if (!process.env.DATABASE_URL) {
  console.log("No DATABASE_URL: the database step is skipped.");
  process.exit(0);
}
const client = new pg.Client({ connectionString: process.env.DATABASE_URL });
await client.connect();
await client.query(await readFile(new URL("../db/schema.sql", import.meta.url), "utf8"));
await client.end();
console.log("Database is up to date.");
