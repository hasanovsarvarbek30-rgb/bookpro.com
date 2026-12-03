import 'dotenv/config';
import pg from 'pg';
import { db as sqliteDb, initDatabase as initSqlite } from './db.js';

const { Pool } = pg;

const USE_PG = Boolean(process.env.DATABASE_URL);
let pool = null;

if (USE_PG) {
  pool = new Pool({
    connectionString: process.env.DATABASE_URL,
    ssl: { rejectUnauthorized: false },
    max: 10
  });
  console.log('Database mode: Supabase PostgreSQL (pg)');
} else {
  initSqlite();
  console.log('Database mode: Local SQLite (set DATABASE_URL in .env to use Supabase PostgreSQL)');
}

function toPgSql(sql) {
  let idx = 0;
  return sql
    .replace(/\?/g, () => `$${++idx}`)
    .replace(/datetime\('now'\)/gi, 'NOW()')
    .replace(/COALESCE\(ROUND\(AVG\(([^)]+)\)\), 0\)/gi, 'COALESCE(ROUND(AVG($1)), 0)');
}

export const dbClient = {
  isPostgres: USE_PG,

  async get(sql, params = []) {
    if (USE_PG) {
      const { rows } = await pool.query(toPgSql(sql), params);
      return rows[0] || null;
    }
    return sqliteDb.prepare(sql).get(...params) || null;
  },

  async all(sql, params = []) {
    if (USE_PG) {
      const { rows } = await pool.query(toPgSql(sql), params);
      return rows;
    }
    return sqliteDb.prepare(sql).all(...params);
  },

  async run(sql, params = []) {
    if (USE_PG) {
      let pgSql = toPgSql(sql).trim();
      const isInsert = /^INSERT\s+INTO/i.test(pgSql) && !/RETURNING\s+/i.test(pgSql);
      if (isInsert) {
        pgSql += ' RETURNING id';
      }
      const res = await pool.query(pgSql, params);
      return {
        lastInsertRowid: res.rows?.[0]?.id ?? null,
        changes: res.rowCount ?? 0
      };
    }
    return sqliteDb.prepare(sql).run(...params);
  }
};

export async function logAuditAsync(userId, action, details = '', ipAddress = '') {
  await dbClient.run(
    'INSERT INTO audit_logs (user_id, action, details, ip_address, created_at) VALUES (?, ?, ?, ?, ?)',
    [userId ?? null, action, details, ipAddress, new Date().toISOString()]
  );
}
