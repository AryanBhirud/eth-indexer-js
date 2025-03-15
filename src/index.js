import express from "express";
import { graphqlHTTP } from "express-graphql";
import { schema } from "./graphql/schema.js";
import { root } from "./graphql/resolvers.js";
import { backfillEvents, setupLiveListeners } from "./blockchain/events.js";
import { pool } from "./db.js";
import { provider } from "./blockchain/provider.js";
import { metricsRouter } from "./metrics.js";

const app = express();
const latestDbBlockRes = await pool.query("SELECT MAX(block_number) as last_block FROM events_new WHERE contract_address = $1", ["0xdAC17F958D2ee523a2206206994597C13D831ec7"]);
let fromBlock = latestDbBlockRes.rows[0].last_block ?? 0;
const latestBlock = await provider.getBlockNumber();
await backfillEvents(fromBlock + 1, latestBlock);
setupLiveListeners();

app.use("/graphql", graphqlHTTP({ schema, rootValue: root, graphiql: true }));
app.use("/metrics", metricsRouter);
app.listen(4000, () => console.log("✅ Server running at http://localhost:4000"));
