// async function processEvent(change, client, resources, cursor = null, blockNum = null, blockId = null) {
//   const { table, pk, operation, fields } = change;
//   const ordinalField = fields.ordinal;
//   console.log("ordinal filed ", ordinalField);
//   const ordinal = ordinalField ? parseInt(ordinalField) : 0;
//   switch (table) {
//     case 'token_sold_events':
//       await processSellEvent(pk, fields, client, resources, cursor, blockNum, blockId, ordinal || 0);
//       break;
    
//     case 'token_bought_events':
//       await processBuyEvent(pk, fields, client, resources, cursor, blockNum, blockId, ordinal || 0);
//       break;
    
//     case 'pool_created_events':
//       await processPoolCreatedEvent(pk, fields, client, resources, cursor, blockNum, blockId, ordinal || 0);
//       break;
    
//     case 'initial_buy_executed_events':
//       await processInitialBuyEvent(pk, fields, client, resources, cursor, blockNum, blockId, ordinal || 0);
//       break;
//   }
// }

// async function processSellEvent(txHash, fields, client, resources, cursor, blockNum, blockId, ordinal) {
//   const poolAddress = fields.pool;
//   const tokenInfo = await getTokenFromPool(poolAddress, client, resources);
  
//   const cleanFields = { ...fields };
//   delete cleanFields.trxHash;
//   delete cleanFields.ordinal;
//   if ('fromLocked' in cleanFields) {
//     cleanFields.fromLocked = Boolean(cleanFields.fromLocked);
//   }
  
//   const eventColumns = Object.keys(cleanFields);
//   const eventValues = Object.values(cleanFields);
//   const eventPlaceholders = eventColumns.map((_, i) => `$${i + 3}`).join(', ');
  
//   let combinedQuery;
//   let allValues;
  
//   if (cursor) {
//     combinedQuery = `
//       WITH event_insert AS (
//         INSERT INTO token_sold_events (trxHash, ordinal, ${eventColumns.join(', ')})
//         VALUES ($1, $2, ${eventPlaceholders})
//         ON CONFLICT (trxHash, ordinal) DO NOTHING
//         RETURNING trxHash
//       ),
//       sell_insert AS (
//         INSERT INTO sells (id, recipient, token, stableAmountOut, tokenAmountIn, blockNumber, blockTimestamp, logIndex)
//         VALUES ($1, $${eventValues.length + 3}, $${eventValues.length + 4}, $${eventValues.length + 5}, $${eventValues.length + 6}, $${eventValues.length + 7}, $${eventValues.length + 8}, $${eventValues.length + 9})
//         ON CONFLICT (id) DO NOTHING
//         RETURNING id
//       ),
//       holder_update AS (
//         INSERT INTO tokenHolders (address, token, balance, lastUpdated)
//         VALUES ($${eventValues.length + 10}, $${eventValues.length + 11}, $${eventValues.length + 12}, NOW())
//         ON CONFLICT (address, token)
//         DO UPDATE SET
//           balance = GREATEST(0, tokenHolders.balance + $${eventValues.length + 12}),
//           lastUpdated = NOW()
//       ),
//       cursor_update AS (
//         INSERT INTO cursors (id, cursor, block_num, block_id)
//         VALUES ('main', $${eventValues.length + 13}, $${eventValues.length + 14}, $${eventValues.length + 15})
//         ON CONFLICT (id) DO UPDATE SET
//           cursor = $${eventValues.length + 13},
//           block_num = $${eventValues.length + 14},
//           block_id = $${eventValues.length + 15}
//       )
//       SELECT 1
//     `;
    
//     allValues = [
//       txHash,
//       ordinal,
//       ...eventValues,
//       fields.recipient || fields.seller,
//       tokenInfo.projectMint,
//       fields.stableAmountOut,
//       fields.projectAmountIn,
//       blockNum || 0,
//       // new Date().toISOString(),
//       Math.floor(Date.now() / 1000),
//       0,
//       fields.seller.toLowerCase(),
//       tokenInfo.projectMint,
//       `-${fields.projectAmountIn}`,
//       cursor,
//       blockNum,
//       blockId
//     ];
//   } else {
//     combinedQuery = `
//       WITH event_insert AS (
//         INSERT INTO token_sold_events (trxHash, ordinal, ${eventColumns.join(', ')})
//         VALUES ($1, $2, ${eventPlaceholders})
//         ON CONFLICT (trxHash, ordinal) DO NOTHING
//         RETURNING trxHash
//       ),
//       sell_insert AS (
//         INSERT INTO sells (id, recipient, token, stableAmountOut, tokenAmountIn, blockNumber, blockTimestamp, logIndex)
//         VALUES ($1, $${eventValues.length + 3}, $${eventValues.length + 4}, $${eventValues.length + 5}, $${eventValues.length + 6}, $${eventValues.length + 7}, $${eventValues.length + 8}, $${eventValues.length + 9})
//         ON CONFLICT (id) DO NOTHING
//         RETURNING id
//       ),
//       holder_update AS (
//         INSERT INTO tokenHolders (address, token, balance, lastUpdated)
//         VALUES ($${eventValues.length + 10}, $${eventValues.length + 11}, $${eventValues.length + 12}, NOW())
//         ON CONFLICT (address, token)
//         DO UPDATE SET
//           balance = GREATEST(0, tokenHolders.balance + $${eventValues.length + 12}),
//           lastUpdated = NOW()
//       )
//       SELECT 1
//     `;
    
//     allValues = [
//       txHash,
//       ordinal,
//       ...eventValues,
//       fields.recipient || fields.seller,
//       tokenInfo.projectMint,
//       fields.stableAmountOut,
//       fields.projectAmountIn,
//       blockNum || 0,
//       // new Date().toISOString(),
//       Math.floor(Date.now() / 1000),
//       0,
//       fields.seller.toLowerCase(),
//       tokenInfo.projectMint,
//       `-${fields.projectAmountIn}`
//     ];
//   }
  
//   const queryStart = Date.now();
//   await client.query(combinedQuery, allValues);
//   const queryTime = Date.now() - queryStart;
//   console.log(`    Sell processed: ${fields.projectAmountIn} tokens (${queryTime}ms DB)`);
// }

// async function processBuyEvent(txHash, fields, client, resources, cursor, blockNum, blockId, ordinal) {
//   const poolAddress = fields.pool;
//   const tokenInfo = await getTokenFromPool(poolAddress, client, resources);
//   const cleanFields = { ...fields };
//   delete cleanFields.trxHash;
//   delete cleanFields.ordinal;
//   if ('isLocked' in cleanFields) {
//     cleanFields.isLocked = Boolean(cleanFields.isLocked);
//   }
  
//   const eventColumns = Object.keys(cleanFields);
//   const eventValues = Object.values(cleanFields);
//   const eventPlaceholders = eventColumns.map((_, i) => `$${i + 3}`).join(', ');
  
//   let combinedQuery;
//   let allValues;
//   console.log(`[BUY EVENT] Using blockNum: ${blockNum || 0}, cursor: ${!!cursor}`);
//   if (cursor) {
//     combinedQuery = `
//       WITH event_insert AS (
//         INSERT INTO token_bought_events (trxHash, ordinal, ${eventColumns.join(', ')})
//         VALUES ($1, $2, ${eventPlaceholders})
//         ON CONFLICT (trxHash, ordinal) DO NOTHING
//         RETURNING trxHash
//       ),
//       buy_insert AS (
//         INSERT INTO buys (id, recipient, token, stableAmountIn, tokenAmountOut, blockNumber, blockTimestamp, logIndex)
//         VALUES ($1, $${eventValues.length + 3}, $${eventValues.length + 4}, $${eventValues.length + 5}, $${eventValues.length + 6}, $${eventValues.length + 7}, $${eventValues.length + 8}, $${eventValues.length + 9})
//         ON CONFLICT (id) DO NOTHING
//         RETURNING id
//       ),
//       holder_update AS (
//         INSERT INTO tokenHolders (address, token, balance, lastUpdated)
//         VALUES ($${eventValues.length + 10}, $${eventValues.length + 11}, $${eventValues.length + 12}, NOW())
//         ON CONFLICT (address, token)
//         DO UPDATE SET
//           balance = GREATEST(0, tokenHolders.balance + $${eventValues.length + 12}),
//           lastUpdated = NOW()
//       ),
//       cursor_update AS (
//         INSERT INTO cursors (id, cursor, block_num, block_id)
//         VALUES ('main', $${eventValues.length + 13}, $${eventValues.length + 14}, $${eventValues.length + 15})
//         ON CONFLICT (id) DO UPDATE SET
//           cursor = $${eventValues.length + 13},
//           block_num = $${eventValues.length + 14},
//           block_id = $${eventValues.length + 15}
//       )
//       SELECT 1
//     `;
    
//     allValues = [
//       txHash,
//       ordinal,
//       ...eventValues,
//       fields.recipient || fields.buyer,
//       tokenInfo.projectMint,
//       fields.stableAmountIn,
//       fields.projectTokensOut,
//       blockNum || 0,
//       // new Date().toISOString(),
//       Math.floor(Date.now() / 1000),
//       0,
//       (fields.recipient || fields.buyer).toLowerCase(),
//       tokenInfo.projectMint,
//       fields.projectTokensOut,
//       cursor,
//       blockNum,
//       blockId
//     ];
//   } else {
//     combinedQuery = `
//       WITH event_insert AS (
//         INSERT INTO token_bought_events (trxHash, ordinal, ${eventColumns.join(', ')})
//         VALUES ($1, $2, ${eventPlaceholders})
//         ON CONFLICT (trxHash, ordinal) DO NOTHING
//         RETURNING trxHash
//       ),
//       buy_insert AS (
//         INSERT INTO buys (id, recipient, token, stableAmountIn, tokenAmountOut, blockNumber, blockTimestamp, logIndex)
//         VALUES ($1, $${eventValues.length + 3}, $${eventValues.length + 4}, $${eventValues.length + 5}, $${eventValues.length + 6}, $${eventValues.length + 7}, $${eventValues.length + 8}, $${eventValues.length + 9})
//         ON CONFLICT (id) DO NOTHING
//         RETURNING id
//       ),
//       holder_update AS (
//         INSERT INTO tokenHolders (address, token, balance, lastUpdated)
//         VALUES ($${eventValues.length + 10}, $${eventValues.length + 11}, $${eventValues.length + 12}, NOW())
//         ON CONFLICT (address, token)
//         DO UPDATE SET
//           balance = GREATEST(0, tokenHolders.balance + $${eventValues.length + 12}),
//           lastUpdated = NOW()
//       )
//       SELECT 1
//     `;
    
//     allValues = [
//       txHash,
//       ordinal,
//       ...eventValues,
//       fields.recipient || fields.buyer,
//       tokenInfo.projectMint,
//       fields.stableAmountIn,
//       fields.projectTokensOut,
//       blockNum || 0,
//       // new Date().toISOString(),
//       Math.floor(Date.now() / 1000),
//       0,
//       (fields.recipient || fields.buyer).toLowerCase(),
//       tokenInfo.projectMint,
//       fields.projectTokensOut
//     ];
//   }
  
//   const queryStart = Date.now();
//   await client.query(combinedQuery, allValues);
//   const queryTime = Date.now() - queryStart;
//   console.log(`    Buy processed: ${fields.projectTokensOut} tokens (${queryTime}ms DB)`);
// }

// async function processPoolCreatedEvent(txHash, fields, client, resources, cursor, blockNum, blockId, ordinal) {
//   const cleanFields = { ...fields };
//   delete cleanFields.trxHash;
//   delete cleanFields.ordinal;
//   if ('hasWalletLimits' in cleanFields) {
//     cleanFields.hasWalletLimits = Boolean(cleanFields.hasWalletLimits);
//   }
//   if ('useRaydium' in cleanFields) {
//     cleanFields.useRaydium = Boolean(cleanFields.useRaydium);
//   }
  
//   const eventColumns = Object.keys(cleanFields);
//   const eventValues = Object.values(cleanFields);
//   const eventPlaceholders = eventColumns.map((_, i) => `$${i + 3}`).join(', ');
  
//   const poolData = await resources.rpcClient.fetchPoolMetadata(fields.pool);
  
//   let combinedQuery;
//   let allValues;
  
//   if (cursor) {
//     combinedQuery = `
//       WITH event_insert AS (
//         INSERT INTO pool_created_events (trxHash, ordinal, ${eventColumns.join(', ')})
//         VALUES ($1, $2, ${eventPlaceholders})
//         ON CONFLICT (trxHash, ordinal) DO NOTHING
//         RETURNING trxHash
//       ),
//       token_insert AS (
//         INSERT INTO tokens (id, poolAddress, name, symbol, gLimitPercent, gLimitPeriod, wLimitPercent, wLimitPeriod, createdAt)
//         VALUES ($${eventValues.length + 3}, $${eventValues.length + 4}, $${eventValues.length + 5}, $${eventValues.length + 6}, $${eventValues.length + 7}, $${eventValues.length + 8}, $${eventValues.length + 9}, $${eventValues.length + 10}, $${eventValues.length + 11})
//         ON CONFLICT (id) DO UPDATE SET
//           name = EXCLUDED.name,
//           symbol = EXCLUDED.symbol
//       ),
//       cursor_update AS (
//         INSERT INTO cursors (id, cursor, block_num, block_id)
//         VALUES ('main', $${eventValues.length + 12}, $${eventValues.length + 13}, $${eventValues.length + 14})
//         ON CONFLICT (id) DO UPDATE SET
//           cursor = $${eventValues.length + 12},
//           block_num = $${eventValues.length + 13},
//           block_id = $${eventValues.length + 14}
//       )
//       SELECT 1
//     `;
    
//     allValues = [
//       txHash,
//       ordinal,
//       ...eventValues,
//       fields.projectMint,
//       fields.pool,
//       poolData.name,
//       poolData.symbol,
//       poolData.gLimitPercent,
//       poolData.gLimitPeriod,
//       poolData.wLimitPercent,
//       poolData.wLimitPeriod,
//       // new Date().toISOString(),
//       Math.floor(Date.now() / 1000),
//       cursor,
//       blockNum,
//       blockId
//     ];
//   } else {
//     combinedQuery = `
//       WITH event_insert AS (
//         INSERT INTO pool_created_events (trxHash, ordinal, ${eventColumns.join(', ')})
//         VALUES ($1, $2, ${eventPlaceholders})
//         ON CONFLICT (trxHash, ordinal) DO NOTHING
//         RETURNING trxHash
//       ),
//       token_insert AS (
//         INSERT INTO tokens (id, poolAddress, name, symbol, gLimitPercent, gLimitPeriod, wLimitPercent, wLimitPeriod, createdAt)
//         VALUES ($${eventValues.length + 3}, $${eventValues.length + 4}, $${eventValues.length + 5}, $${eventValues.length + 6}, $${eventValues.length + 7}, $${eventValues.length + 8}, $${eventValues.length + 9}, $${eventValues.length + 10}, $${eventValues.length + 11})
//         ON CONFLICT (id) DO UPDATE SET
//           name = EXCLUDED.name,
//           symbol = EXCLUDED.symbol
//       )
//       SELECT 1
//     `;
    
//     allValues = [
//       txHash,
//       ordinal,
//       ...eventValues,
//       fields.projectMint,
//       fields.pool,
//       poolData.name,
//       poolData.symbol,
//       poolData.gLimitPercent,
//       poolData.gLimitPeriod,
//       poolData.wLimitPercent,
//       poolData.wLimitPeriod,
//       new Date().toISOString()
//     ];
//   }
  
//   resources.cache.set(`pool:${fields.pool}`, {
//     projectMint: fields.projectMint,
//     ...poolData
//   });
  
//   const queryStart = Date.now();
//   await client.query(combinedQuery, allValues);
//   const queryTime = Date.now() - queryStart;
//   console.log(`    Pool created: ${poolData.symbol} (${queryTime}ms DB)`);
// }

// async function processInitialBuyEvent(txHash, fields, client, resources, cursor, blockNum, blockId, ordinal) {
//   const cleanFields = { ...fields };
//   delete cleanFields.trxHash;
//   delete cleanFields.ordinal;
//   if ('isLocked' in cleanFields) {
//     cleanFields.isLocked = Boolean(cleanFields.isLocked);
//   }
  
//   const eventColumns = Object.keys(cleanFields);
//   const eventValues = Object.values(cleanFields);
//   const eventPlaceholders = eventColumns.map((_, i) => `$${i + 3}`).join(', ');
  
//   await client.query(
//     `INSERT INTO initial_buy_executed_events (trxHash, ordinal, ${eventColumns.join(', ')})
//      VALUES ($1, $2, ${eventPlaceholders})
//      ON CONFLICT (trxHash, ordinal) DO NOTHING`,
//     [txHash, ordinal, ...eventValues]
//   );
  
//   console.log(`    Initial buy event recorded: ${fields.tokensReceived} tokens`);
  
//   const buyFields = {
//     pool: fields.pool,
//     buyer: fields.creator,
//     recipient: fields.creator,
//     stableAmountIn: fields.stableAmount,
//     projectTokensOut: fields.tokensReceived,
//     isLocked: fields.isLocked,
//     newPrice: fields?.newPrice || "0"
//   };
  
//   await processBuyEvent(txHash, buyFields, client, resources, cursor, blockNum, blockId, ordinal);
// }

// async function getTokenFromPool(poolAddress, client, resources) {
//   console.log(`   [EVT] getTokenFromPool called for ${poolAddress.slice(0, 8)}...`);
//   const cached = resources.cache.get(`pool:${poolAddress}`);
//   console.log(`   [EVT] resources.cache lookup for pool:${poolAddress.slice(0, 8)}... = ${cached ? 'HIT' : 'MISS'}`);
//   if (cached) {
//     return cached;
//   }
  
//   console.log(`   [EVT] Calling rpcClient.fetchPoolMetadata for ${poolAddress.slice(0, 8)}...`);
//   const startFetch = Date.now();
//   const poolData = await resources.rpcClient.fetchPoolMetadata(poolAddress);

//   console.log(`   [EVT] fetchPoolMetadata returned in ${Date.now() - startFetch}ms`);
//   resources.cache.set(`pool:${poolAddress}`, poolData);
//   return poolData;
// }

// async function updateTokenHolderBalance(address, tokenId, amount, client) {
//   const numAmount = BigInt(amount);
  
//   await client.query(`
//     INSERT INTO tokenHolders (address, token, balance, lastUpdated)
//     VALUES ($1, $2, $3, NOW())
//     ON CONFLICT (address, token)
//     DO UPDATE SET
//       balance = GREATEST(0, tokenHolders.balance + $3),
//       lastUpdated = NOW()
//   `, [address.toLowerCase(), tokenId, amount]);
// }

// module.exports = { processEvent };


















async function processEvent(change, client, resources, cursor = null, blockNum = null, blockId = null) {
  const { table, pk, operation, fields } = change;
  const ordinalField = fields.ordinal;
  console.log("ordinal filed ", ordinalField);
  const ordinal = ordinalField ? parseInt(ordinalField) : 0;
  switch (table) {
    case 'token_sold_events':
      await processSellEvent(pk, fields, client, resources, cursor, blockNum, blockId, ordinal || 0);
      break;
    
    case 'token_bought_events':
      await processBuyEvent(pk, fields, client, resources, cursor, blockNum, blockId, ordinal || 0);
      break;
    
    case 'pool_created_events':
      await processPoolCreatedEvent(pk, fields, client, resources, cursor, blockNum, blockId, ordinal || 0);
      break;
    
    case 'initial_buy_executed_events':
      await processInitialBuyEvent(pk, fields, client, resources, cursor, blockNum, blockId, ordinal || 0);
      break;
  }
}

async function processSellEvent(txHash, fields, client, resources, cursor, blockNum, blockId, ordinal) {
  const poolAddress = fields.pool;
  const tokenInfo = await getTokenFromPool(poolAddress, client, resources);
  
  const cleanFields = { ...fields };
  delete cleanFields.trxHash;
  delete cleanFields.ordinal;
  if ('fromLocked' in cleanFields) {
    cleanFields.fromLocked = Boolean(cleanFields.fromLocked);
  }
  
  const eventColumns = Object.keys(cleanFields);
  const eventValues = Object.values(cleanFields);
  const eventPlaceholders = eventColumns.map((_, i) => `$${i + 3}`).join(', ');
  
  // Get newPrice from fields (default to 0 if not present)
  const newPrice = fields.newPrice || '0';
  
  let combinedQuery;
  let allValues;
  
  if (cursor) {
    combinedQuery = `
      WITH event_insert AS (
        INSERT INTO token_sold_events (trxHash, ordinal, ${eventColumns.join(', ')})
        VALUES ($1, $2, ${eventPlaceholders})
        ON CONFLICT (trxHash, ordinal) DO NOTHING
        RETURNING trxHash
      ),
      sell_insert AS (
        INSERT INTO sells (id, recipient, token, stableAmountOut, tokenAmountIn, blockNumber, blockTimestamp, logIndex, newPrice)
        VALUES ($1, $${eventValues.length + 3}, $${eventValues.length + 4}, $${eventValues.length + 5}, $${eventValues.length + 6}, $${eventValues.length + 7}, $${eventValues.length + 8}, $${eventValues.length + 9}, $${eventValues.length + 10})
        ON CONFLICT (id) DO NOTHING
        RETURNING id
      ),
      holder_update AS (
        INSERT INTO tokenHolders (address, token, balance, lastUpdated)
        VALUES ($${eventValues.length + 11}, $${eventValues.length + 12}, $${eventValues.length + 13}, NOW())
        ON CONFLICT (address, token)
        DO UPDATE SET
          balance = GREATEST(0, tokenHolders.balance + $${eventValues.length + 13}),
          lastUpdated = NOW()
      ),
      cursor_update AS (
        INSERT INTO cursors (id, cursor, block_num, block_id)
        VALUES ('main', $${eventValues.length + 14}, $${eventValues.length + 15}, $${eventValues.length + 16})
        ON CONFLICT (id) DO UPDATE SET
          cursor = $${eventValues.length + 14},
          block_num = $${eventValues.length + 15},
          block_id = $${eventValues.length + 16}
      )
      SELECT 1
    `;
    
    allValues = [
      txHash,
      ordinal,
      ...eventValues,
      fields.recipient || fields.seller,
      tokenInfo.projectMint,
      fields.stableAmountOut,
      fields.projectAmountIn,
      blockNum || 0,
      Math.floor(Date.now() / 1000),
      0,
      newPrice,  // Added newPrice
      fields.seller.toLowerCase(),
      tokenInfo.projectMint,
      `-${fields.projectAmountIn}`,
      cursor,
      blockNum,
      blockId
    ];
  } else {
    combinedQuery = `
      WITH event_insert AS (
        INSERT INTO token_sold_events (trxHash, ordinal, ${eventColumns.join(', ')})
        VALUES ($1, $2, ${eventPlaceholders})
        ON CONFLICT (trxHash, ordinal) DO NOTHING
        RETURNING trxHash
      ),
      sell_insert AS (
        INSERT INTO sells (id, recipient, token, stableAmountOut, tokenAmountIn, blockNumber, blockTimestamp, logIndex, newPrice)
        VALUES ($1, $${eventValues.length + 3}, $${eventValues.length + 4}, $${eventValues.length + 5}, $${eventValues.length + 6}, $${eventValues.length + 7}, $${eventValues.length + 8}, $${eventValues.length + 9}, $${eventValues.length + 10})
        ON CONFLICT (id) DO NOTHING
        RETURNING id
      ),
      holder_update AS (
        INSERT INTO tokenHolders (address, token, balance, lastUpdated)
        VALUES ($${eventValues.length + 11}, $${eventValues.length + 12}, $${eventValues.length + 13}, NOW())
        ON CONFLICT (address, token)
        DO UPDATE SET
          balance = GREATEST(0, tokenHolders.balance + $${eventValues.length + 13}),
          lastUpdated = NOW()
      )
      SELECT 1
    `;
    
    allValues = [
      txHash,
      ordinal,
      ...eventValues,
      fields.recipient || fields.seller,
      tokenInfo.projectMint,
      fields.stableAmountOut,
      fields.projectAmountIn,
      blockNum || 0,
      Math.floor(Date.now() / 1000),
      0,
      newPrice,  // Added newPrice
      fields.seller.toLowerCase(),
      tokenInfo.projectMint,
      `-${fields.projectAmountIn}`
    ];
  }
  
  const queryStart = Date.now();
  await client.query(combinedQuery, allValues);
  const queryTime = Date.now() - queryStart;
  console.log(`    Sell processed: ${fields.projectAmountIn} tokens (${queryTime}ms DB)`);
}

async function processBuyEvent(txHash, fields, client, resources, cursor, blockNum, blockId, ordinal) {
  const poolAddress = fields.pool;
  const tokenInfo = await getTokenFromPool(poolAddress, client, resources);
  const cleanFields = { ...fields };
  delete cleanFields.trxHash;
  delete cleanFields.ordinal;
  if ('isLocked' in cleanFields) {
    cleanFields.isLocked = Boolean(cleanFields.isLocked);
  }
  
  const eventColumns = Object.keys(cleanFields);
  const eventValues = Object.values(cleanFields);
  const eventPlaceholders = eventColumns.map((_, i) => `$${i + 3}`).join(', ');
  
  // Get newPrice from fields (default to 0 if not present)
  const newPrice = fields.newPrice || '0';
  
  let combinedQuery;
  let allValues;
  console.log(`[BUY EVENT] Using blockNum: ${blockNum || 0}, cursor: ${!!cursor}, newPrice: ${newPrice}`);
  if (cursor) {
    combinedQuery = `
      WITH event_insert AS (
        INSERT INTO token_bought_events (trxHash, ordinal, ${eventColumns.join(', ')})
        VALUES ($1, $2, ${eventPlaceholders})
        ON CONFLICT (trxHash, ordinal) DO NOTHING
        RETURNING trxHash
      ),
      buy_insert AS (
        INSERT INTO buys (id, recipient, token, stableAmountIn, tokenAmountOut, blockNumber, blockTimestamp, logIndex, newPrice)
        VALUES ($1, $${eventValues.length + 3}, $${eventValues.length + 4}, $${eventValues.length + 5}, $${eventValues.length + 6}, $${eventValues.length + 7}, $${eventValues.length + 8}, $${eventValues.length + 9}, $${eventValues.length + 10})
        ON CONFLICT (id) DO NOTHING
        RETURNING id
      ),
      holder_update AS (
        INSERT INTO tokenHolders (address, token, balance, lastUpdated)
        VALUES ($${eventValues.length + 11}, $${eventValues.length + 12}, $${eventValues.length + 13}, NOW())
        ON CONFLICT (address, token)
        DO UPDATE SET
          balance = GREATEST(0, tokenHolders.balance + $${eventValues.length + 13}),
          lastUpdated = NOW()
      ),
      cursor_update AS (
        INSERT INTO cursors (id, cursor, block_num, block_id)
        VALUES ('main', $${eventValues.length + 14}, $${eventValues.length + 15}, $${eventValues.length + 16})
        ON CONFLICT (id) DO UPDATE SET
          cursor = $${eventValues.length + 14},
          block_num = $${eventValues.length + 15},
          block_id = $${eventValues.length + 16}
      )
      SELECT 1
    `;
    
    allValues = [
      txHash,
      ordinal,
      ...eventValues,
      fields.recipient || fields.buyer,
      tokenInfo.projectMint,
      fields.stableAmountIn,
      fields.projectTokensOut,
      blockNum || 0,
      Math.floor(Date.now() / 1000),
      0,
      newPrice,  // Added newPrice
      (fields.recipient || fields.buyer).toLowerCase(),
      tokenInfo.projectMint,
      fields.projectTokensOut,
      cursor,
      blockNum,
      blockId
    ];
  } else {
    combinedQuery = `
      WITH event_insert AS (
        INSERT INTO token_bought_events (trxHash, ordinal, ${eventColumns.join(', ')})
        VALUES ($1, $2, ${eventPlaceholders})
        ON CONFLICT (trxHash, ordinal) DO NOTHING
        RETURNING trxHash
      ),
      buy_insert AS (
        INSERT INTO buys (id, recipient, token, stableAmountIn, tokenAmountOut, blockNumber, blockTimestamp, logIndex, newPrice)
        VALUES ($1, $${eventValues.length + 3}, $${eventValues.length + 4}, $${eventValues.length + 5}, $${eventValues.length + 6}, $${eventValues.length + 7}, $${eventValues.length + 8}, $${eventValues.length + 9}, $${eventValues.length + 10})
        ON CONFLICT (id) DO NOTHING
        RETURNING id
      ),
      holder_update AS (
        INSERT INTO tokenHolders (address, token, balance, lastUpdated)
        VALUES ($${eventValues.length + 11}, $${eventValues.length + 12}, $${eventValues.length + 13}, NOW())
        ON CONFLICT (address, token)
        DO UPDATE SET
          balance = GREATEST(0, tokenHolders.balance + $${eventValues.length + 13}),
          lastUpdated = NOW()
      )
      SELECT 1
    `;
    
    allValues = [
      txHash,
      ordinal,
      ...eventValues,
      fields.recipient || fields.buyer,
      tokenInfo.projectMint,
      fields.stableAmountIn,
      fields.projectTokensOut,
      blockNum || 0,
      Math.floor(Date.now() / 1000),
      0,
      newPrice,  // Added newPrice
      (fields.recipient || fields.buyer).toLowerCase(),
      tokenInfo.projectMint,
      fields.projectTokensOut
    ];
  }
  
  const queryStart = Date.now();
  await client.query(combinedQuery, allValues);
  const queryTime = Date.now() - queryStart;
  console.log(`    Buy processed: ${fields.projectTokensOut} tokens (${queryTime}ms DB)`);
}

async function processPoolCreatedEvent(txHash, fields, client, resources, cursor, blockNum, blockId, ordinal) {
  const cleanFields = { ...fields };
  delete cleanFields.trxHash;
  delete cleanFields.ordinal;
  if ('hasWalletLimits' in cleanFields) {
    cleanFields.hasWalletLimits = Boolean(cleanFields.hasWalletLimits);
  }
  if ('useRaydium' in cleanFields) {
    cleanFields.useRaydium = Boolean(cleanFields.useRaydium);
  }
  
  const eventColumns = Object.keys(cleanFields);
  const eventValues = Object.values(cleanFields);
  const eventPlaceholders = eventColumns.map((_, i) => `$${i + 3}`).join(', ');
  
  const poolData = await resources.rpcClient.fetchPoolMetadata(fields.pool);
  
  let combinedQuery;
  let allValues;
  
  if (cursor) {
    combinedQuery = `
      WITH event_insert AS (
        INSERT INTO pool_created_events (trxHash, ordinal, ${eventColumns.join(', ')})
        VALUES ($1, $2, ${eventPlaceholders})
        ON CONFLICT (trxHash, ordinal) DO NOTHING
        RETURNING trxHash
      ),
      token_insert AS (
        INSERT INTO tokens (id, poolAddress, name, symbol, gLimitPercent, gLimitPeriod, wLimitPercent, wLimitPeriod, createdAt)
        VALUES ($${eventValues.length + 3}, $${eventValues.length + 4}, $${eventValues.length + 5}, $${eventValues.length + 6}, $${eventValues.length + 7}, $${eventValues.length + 8}, $${eventValues.length + 9}, $${eventValues.length + 10}, $${eventValues.length + 11})
        ON CONFLICT (id) DO UPDATE SET
          name = EXCLUDED.name,
          symbol = EXCLUDED.symbol
      ),
      cursor_update AS (
        INSERT INTO cursors (id, cursor, block_num, block_id)
        VALUES ('main', $${eventValues.length + 12}, $${eventValues.length + 13}, $${eventValues.length + 14})
        ON CONFLICT (id) DO UPDATE SET
          cursor = $${eventValues.length + 12},
          block_num = $${eventValues.length + 13},
          block_id = $${eventValues.length + 14}
      )
      SELECT 1
    `;
    
    allValues = [
      txHash,
      ordinal,
      ...eventValues,
      fields.projectMint,
      fields.pool,
      poolData.name,
      poolData.symbol,
      poolData.gLimitPercent,
      poolData.gLimitPeriod,
      poolData.wLimitPercent,
      poolData.wLimitPeriod,
      Math.floor(Date.now() / 1000),
      cursor,
      blockNum,
      blockId
    ];
  } else {
    combinedQuery = `
      WITH event_insert AS (
        INSERT INTO pool_created_events (trxHash, ordinal, ${eventColumns.join(', ')})
        VALUES ($1, $2, ${eventPlaceholders})
        ON CONFLICT (trxHash, ordinal) DO NOTHING
        RETURNING trxHash
      ),
      token_insert AS (
        INSERT INTO tokens (id, poolAddress, name, symbol, gLimitPercent, gLimitPeriod, wLimitPercent, wLimitPeriod, createdAt)
        VALUES ($${eventValues.length + 3}, $${eventValues.length + 4}, $${eventValues.length + 5}, $${eventValues.length + 6}, $${eventValues.length + 7}, $${eventValues.length + 8}, $${eventValues.length + 9}, $${eventValues.length + 10}, $${eventValues.length + 11})
        ON CONFLICT (id) DO UPDATE SET
          name = EXCLUDED.name,
          symbol = EXCLUDED.symbol
      )
      SELECT 1
    `;
    
    allValues = [
      txHash,
      ordinal,
      ...eventValues,
      fields.projectMint,
      fields.pool,
      poolData.name,
      poolData.symbol,
      poolData.gLimitPercent,
      poolData.gLimitPeriod,
      poolData.wLimitPercent,
      poolData.wLimitPeriod,
      new Date().toISOString()
    ];
  }
  
  resources.cache.set(`pool:${fields.pool}`, {
    projectMint: fields.projectMint,
    ...poolData
  });
  
  const queryStart = Date.now();
  await client.query(combinedQuery, allValues);
  const queryTime = Date.now() - queryStart;
  console.log(`    Pool created: ${poolData.symbol} (${queryTime}ms DB)`);
}

async function processInitialBuyEvent(txHash, fields, client, resources, cursor, blockNum, blockId, ordinal) {
  const cleanFields = { ...fields };
  delete cleanFields.trxHash;
  delete cleanFields.ordinal;
  if ('isLocked' in cleanFields) {
    cleanFields.isLocked = Boolean(cleanFields.isLocked);
  }
  
  const eventColumns = Object.keys(cleanFields);
  const eventValues = Object.values(cleanFields);
  const eventPlaceholders = eventColumns.map((_, i) => `$${i + 3}`).join(', ');
  
  await client.query(
    `INSERT INTO initial_buy_executed_events (trxHash, ordinal, ${eventColumns.join(', ')})
     VALUES ($1, $2, ${eventPlaceholders})
     ON CONFLICT (trxHash, ordinal) DO NOTHING`,
    [txHash, ordinal, ...eventValues]
  );
  
  console.log(`    Initial buy event recorded: ${fields.tokensReceived} tokens`);
  
  const buyFields = {
    pool: fields.pool,
    buyer: fields.creator,
    recipient: fields.creator,
    stableAmountIn: fields.stableAmount,
    projectTokensOut: fields.tokensReceived,
    isLocked: fields.isLocked,
    newPrice: fields?.newPrice || "0"
  };
  
  await processBuyEvent(txHash, buyFields, client, resources, cursor, blockNum, blockId, ordinal);
}

async function getTokenFromPool(poolAddress, client, resources) {
  console.log(`   [EVT] getTokenFromPool called for ${poolAddress.slice(0, 8)}...`);
  const cached = resources.cache.get(`pool:${poolAddress}`);
  console.log(`   [EVT] resources.cache lookup for pool:${poolAddress.slice(0, 8)}... = ${cached ? 'HIT' : 'MISS'}`);
  if (cached) {
    return cached;
  }
  
  console.log(`   [EVT] Calling rpcClient.fetchPoolMetadata for ${poolAddress.slice(0, 8)}...`);
  const startFetch = Date.now();
  const poolData = await resources.rpcClient.fetchPoolMetadata(poolAddress);

  console.log(`   [EVT] fetchPoolMetadata returned in ${Date.now() - startFetch}ms`);
  resources.cache.set(`pool:${poolAddress}`, poolData);
  return poolData;
}

async function updateTokenHolderBalance(address, tokenId, amount, client) {
  const numAmount = BigInt(amount);
  
  await client.query(`
    INSERT INTO tokenHolders (address, token, balance, lastUpdated)
    VALUES ($1, $2, $3, NOW())
    ON CONFLICT (address, token)
    DO UPDATE SET
      balance = GREATEST(0, tokenHolders.balance + $3),
      lastUpdated = NOW()
  `, [address.toLowerCase(), tokenId, amount]);
}

module.exports = { processEvent };
