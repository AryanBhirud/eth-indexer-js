import { pool } from "../db.js";
import { redis } from "../redis.js";
import { CACHE_TTL } from "../config.js"
import GraphQLJSON from "graphql-type-json";

export let cacheHits = 0;
export let cacheMisses = 0;

export const root = {
  JSON: GraphQLJSON,
  events: async ({ filter, pagination, orderBy }) => {
    const cacheKey = `events:${JSON.stringify({ filter, pagination, orderBy })}`;
    const cached = await redis.get(cacheKey);
    if (cached) { cacheHits++; return JSON.parse(cached); }
    cacheMisses++;
    let query = "SELECT * FROM events_new WHERE 1=1";
    const params = [];
    let idx = 1;
    if (filter) {
      if (filter.name) { query += ` AND name = $${idx++}`; params.push(filter.name); }
      if (filter.minBlock) { query += ` AND block_number >= $${idx++}`; params.push(filter.minBlock); }
      if (filter.maxBlock) { query += ` AND block_number <= $${idx++}`; params.push(filter.maxBlock); }
      if (filter.fromAddress) { query += ` AND args->>'from' = $${idx++}`; params.push(filter.fromAddress); }
      if (filter.toAddress) { query += ` AND args->>'to' = $${idx++}`; params.push(filter.toAddress); }
    }
    const fieldMap = {
      id: "id",
      contractAddress: "contract_address",
      name: "name",
      args: "args",
      blockNumber: "block_number",
      txHash: "tx_hash",
      logIndex: "log_index",
      createdAt: "created_at",
    };
    
    if (orderBy && orderBy.field) {
      const dbField = fieldMap[orderBy.field];
      if (dbField) {
        const dir = orderBy.direction?.toUpperCase() === "DESC" ? "DESC" : "ASC";
        query += ` ORDER BY "${dbField}" ${dir}`;
      }
    }
    
    if (pagination) { if (pagination.limit) query += ` LIMIT ${pagination.limit}`; if (pagination.offset) query += ` OFFSET ${pagination.offset}`; }
    const res = await pool.query(query, params);
    const result = res.rows.map(r => ({
      id: r.id,
      contractAddress: r.contract_address,
      name: r.name,
      args: r.args,
      blockNumber: r.block_number,
      txHash: r.tx_hash,
      logIndex: r.log_index,
      createdAt: r.created_at.toISOString()
    }));
    await redis.set(cacheKey, JSON.stringify(result), "EX", CACHE_TTL);
    return result;
  }
};
