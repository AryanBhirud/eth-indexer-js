import express from "express";
import { pool } from "./db.js";
import { cacheHits, cacheMisses } from "./graphql/resolvers.js";

export const metricsRouter = express.Router();

metricsRouter.get("/", async (req, res) => {
  const totalRes = await pool.query("SELECT COUNT(*) FROM events_new");
  const typeRes = await pool.query("SELECT name, COUNT(*) as count FROM events_new GROUP BY name");
  const latestBlockRes = await pool.query("SELECT MAX(block_number) as latest_block FROM events_new");
  res.json({
    totalEvents: parseInt(totalRes.rows[0].count, 10),
    eventsPerType: typeRes.rows.reduce((acc, r) => { acc[r.name] = parseInt(r.count, 10); return acc; }, {}),
    latestBlock: latestBlockRes.rows[0].latest_block ?? null,
    cacheHits,
    cacheMisses
  });
});
