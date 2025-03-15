import Redis from "ioredis";
import { REDIS_CONFIG } from "./config.js";
export const redis = new Redis(REDIS_CONFIG);
