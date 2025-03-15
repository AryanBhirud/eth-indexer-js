import { buildSchema } from "graphql";
export const schema = buildSchema(`
  scalar JSON
  input EventFilter { name: String fromAddress: String toAddress: String minBlock: Int maxBlock: Int }
  input Pagination { limit: Int offset: Int }
  input OrderBy { field: String direction: String }
  type Event { id: Int! contractAddress: String! name: String! args: JSON! blockNumber: Int txHash: String logIndex: Int createdAt: String }
  type Query { events(filter: EventFilter pagination: Pagination orderBy: OrderBy): [Event!]! }
`);
