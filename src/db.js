import pkg from "pg";
import { PG_CONFIG } from "./config.js";
const { Pool } = pkg;
export const pool = new Pool(PG_CONFIG);
await pool.query(`
CREATE TABLE IF NOT EXISTS events_new (
  id SERIAL PRIMARY KEY,
  contract_address TEXT NOT NULL,
  name TEXT NOT NULL,
  args JSONB NOT NULL,
  block_number BIGINT,
  tx_hash TEXT,
  log_index INTEGER,
  created_at TIMESTAMP DEFAULT NOW(),
  UNIQUE (tx_hash, log_index)
);
`);
