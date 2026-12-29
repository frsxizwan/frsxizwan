import pg from "pg";

/* Hosted databases hand out addresses with sslmode=require. This always checks the server's certificate as well. */
const address = process.env.DATABASE_URL?.replace(/\bsslmode=(prefer|require|verify-ca)\b/, "sslmode=verify-full");
export const pool = new pg.Pool({ connectionString: address, max: 3, idleTimeoutMillis: 10_000, connectionTimeoutMillis: 8_000 });
pool.on("error", e => console.error("database connection dropped:", e.message));

export const q = async (sql, args = [], c = pool) => (await c.query(sql, args)).rows;
export const one = async (sql, args, c) => (await q(sql, args, c))[0];

/* Everything inside happens together or not at all */
export const tx = async fn => {
  const c = await pool.connect();
  try {
    await c.query("begin");
    const out = await fn(c);
    await c.query("commit");
    return out;
  } catch (e) {
    await c.query("rollback").catch(() => {});
    throw e;
  } finally { c.release(); }
};
