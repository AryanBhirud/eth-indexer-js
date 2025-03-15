import { provider, contract, iface, eventFragments } from "./provider.js";
import { pool } from "../db.js";
import { CONTRACT_ADDRESS, BATCH_SIZE } from "../config.js";

export async function backfillEvents(fromBlock, toBlock) {
  for (let start = fromBlock; start <= toBlock; start += BATCH_SIZE) {
    const end = Math.min(start + BATCH_SIZE - 1, toBlock);
    try {
      let allLogs = [];
      for (const fragment of eventFragments) {
        const topic = iface.getEventTopic(fragment);
        const logs = await provider.getLogs({ fromBlock: start, toBlock: end, address: CONTRACT_ADDRESS, topics: [topic] });
        allLogs.push(...logs.map(log => iface.parseLog(log)));
      }
      for (const event of allLogs) {
        const argObj = {};
        event.eventFragment.inputs.forEach(input => {
          argObj[input.name] = event.args[input.name]?.toString?.() ?? event.args[input.name];
        });
        await pool.query(
          `INSERT INTO events_new (contract_address, name, args, block_number, tx_hash, log_index)
           VALUES ($1, $2, $3::jsonb, $4, $5, $6) ON CONFLICT (tx_hash, log_index) DO NOTHING`,
          [CONTRACT_ADDRESS, event.name, JSON.stringify(argObj), event.blockNumber, event.transactionHash, event.logIndex ?? null]
        );
      }
      await new Promise(r => setTimeout(r, 200));
    } catch {
      await new Promise(r => setTimeout(r, 1000));
      start -= BATCH_SIZE;
    }
  }
}

export function setupLiveListeners() {
  for (const fragment of eventFragments) {
    const eventName = fragment.name;
    contract.on(eventName, async (...args) => {
      const event = args[args.length - 1];
      let blockNumber = event?.log?.blockNumber ?? event?.blockNumber ?? null;
      let txHash = event?.log?.transactionHash ?? event?.transactionHash ?? null;
      const logIndex = event?.log?.logIndex ?? null;
      if (!blockNumber && event?.transactionHash) {
        try {
          const receipt = await provider.getTransactionReceipt(event.transactionHash);
          blockNumber = receipt?.blockNumber ?? null;
          txHash = receipt?.transactionHash ?? txHash;
        } catch {}
      }
      const argObj = {};
      fragment.inputs.forEach((input, i) => {
        argObj[input.name] = args[i]?.toString?.() ?? args[i];
      });
      await pool.query(
        `INSERT INTO events_new (contract_address, name, args, block_number, tx_hash, log_index)
         VALUES ($1, $2, $3::jsonb, $4, $5, $6) ON CONFLICT (tx_hash, log_index) DO NOTHING`,
        [CONTRACT_ADDRESS, eventName, JSON.stringify(argObj), blockNumber, txHash, logIndex]
      );
    });
  }
}
