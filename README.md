# Ethereum Event Indexer


A high-performance Ethereum smart contract event indexer built with Node.js, GraphQL, PostgreSQL, and Redis caching, complete with metrics and a dashboard.


## Features


* Backfill historical events and index live events from Ethereum contracts.
* Store events in PostgreSQL with unique constraints to avoid duplicates.
* GraphQL API to query events with filtering, pagination, and sorting.
* Redis caching for fast query responses.
* Metrics endpoint showing total events, events per type, latest block, and cache hits/misses.




## Prerequisites


* Node.js 20+
* PostgreSQL 13+
* Redis 6+
* PNPM package manager
* Ethereum WebSocket provider URL (Alchemy, Infura, etc.)


## Environment Variables


Create a `.env` file in the root:


```
WS_URL=wss://your-ethereum-node
CONTRACT_ADDRESS=0xdAC17F958D2ee523a2206206994597C13D831ec7
PG_HOST=localhost
PG_PORT=5432
PG_USER=postgres
PG_PASSWORD=yourpassword
PG_DATABASE=eventsdb
REDIS_HOST=127.0.0.1
REDIS_PORT=6379
```


## Installation


```bash
pnpm install
```


## Running Locally


```bash
node src/index.js
```


GraphQL API will be available at: `http://localhost:4000/graphql`
Metrics endpoint: `http://localhost:4000/metrics`


## Docker


Build the Docker image:


```bash
docker build -t eth-indexer .
```


Run the container:


```bash
docker run -p 4000:4000 --env-file .env eth-indexer
```


## GraphQL Queries


Example query to fetch events:


```graphql
query {
 events {
   id
   contractAddress
   name
   args
   blockNumber
   txHash
   logIndex
   createdAt
 }
}
```


## Metrics


Visit `/metrics` for JSON metrics including:


* Total events
* Events per type
* Latest block number
* Cache hits and misses
