import dotenv from "dotenv";
dotenv.config();

export const WS_URL = process.env.WS_URL;
export const CONTRACT_ADDRESS = process.env.CONTRACT_ADDRESS;
export const CONTRACT_ABI = [
  "event Transfer(address indexed from, address indexed to, uint256 value)",
  "event Approval(address indexed owner, address indexed spender, uint256 value)"
];
export const PG_CONFIG = {
  host: process.env.PG_HOST,
  port: parseInt(process.env.PG_PORT),
  user: process.env.PG_USER,
  password: process.env.PG_PASSWORD,
  database: process.env.PG_DATABASE
};
export const REDIS_CONFIG = {
  host: process.env.REDIS_HOST || "127.0.0.1",
  port: parseInt(process.env.REDIS_PORT) || 6379
};
export const CACHE_TTL = 30;
export const BATCH_SIZE = 10;
