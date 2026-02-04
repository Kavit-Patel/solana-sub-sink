// const express = require('express');
// const router = express.Router();

// router.get('/buy-sell-data/:tokenAddress', async (req, res) => {
//   try {
//     const { tokenAddress } = req.params;
//     const { db } = req.resources;
    
//     const client = await db.pool.connect();
    
//     try {
//       const buysResult = await client.query(`
//         SELECT 
//           id as "id", recipient, stableAmountIn as "stableAmountIn", 
//           tokenAmountOut as "tokenAmountOut", blockTimestamp as "blockTimestamp",
//           token, blockNumber as "blockNumber", logIndex as "logIndex"
//         FROM buys
//         WHERE token = $1
//         ORDER BY blockTimestamp DESC
//       `, [tokenAddress]);
      
//       const sellsResult = await client.query(`
//         SELECT 
//           id as "id", recipient, stableAmountOut as "stableAmountOut", 
//           tokenAmountIn as "tokenAmountIn", blockTimestamp as "blockTimestamp",
//           token, blockNumber as "blockNumber", logIndex as "logIndex"
//         FROM sells
//         WHERE token = $1
//         ORDER BY blockTimestamp DESC
//       `, [tokenAddress]);
      
//       res.json({
//         message: 'Data fetched successfully',
//         data: {
//           buys: buysResult.rows.map(row => ({ ...row, __typename: 'Buy' })),
//           sells: sellsResult.rows.map(row => ({ ...row, __typename: 'Sell' }))
//         }
//       });
      
//     } finally {
//       client.release();
//     }
    
//   } catch (error) {
//     console.error(error);
//     res.status(500).json({ message: 'Internal server error', data: {} });
//   }
// });

// router.get('/token-data/:tokenAddress', async (req, res) => {
//   try {
//     const { tokenAddress } = req.params;
//     const { db, cache } = req.resources;
    
//     const cached = cache.get(`token:${tokenAddress}`);
//     if (cached) {
//       return res.json({
//         message: 'Data fetched successfully',
//         data: { tokens: [cached] }
//       });
//     }
    
//     const client = await db.pool.connect();
    
//     try {
//       const result = await client.query(`
//         SELECT 
//           id, poolAddress as "poolAddress", name, symbol,
//           gLimitPercent as "gLimitPercent", gLimitPeriod as "gLimitPeriod",
//           wLimitPercent as "wLimitPercent", wLimitPeriod as "wLimitPeriod",
//           createdAt as "createdAt"
//         FROM tokens
//         WHERE id = $1
//       `, [tokenAddress]);
      
//       if (result.rows.length > 0) {
//         cache.set(`token:${tokenAddress}`, result.rows[0]);
//       }
      
//       res.json({
//         message: 'Data fetched successfully',
//         data: { tokens: result.rows }
//       });
      
//     } finally {
//       client.release();
//     }
    
//   } catch (error) {
//     console.error(error);
//     res.status(500).json({ message: 'Internal server error', data: {} });
//   }
// });

// router.get('/token-holders/:tokenAddress', async (req, res) => {
//   try {
//     const { tokenAddress } = req.params;
//     const { db } = req.resources;
    
//     const client = await db.pool.connect();
    
//     try {
//       const result = await client.query(`
//         SELECT 
//           address, 
//           token,
//           balance::text as balance
//         FROM tokenHolders
//         WHERE token = $1 AND balance > 0
//         ORDER BY balance DESC
//       `, [tokenAddress]);
      
//       res.json({
//         message: 'Data fetched successfully',
//         data: { tokenHolders: result.rows }
//       });
      
//     } finally {
//       client.release();
//     }
    
//   } catch (error) {
//     console.error(error);
//     res.status(500).json({ message: 'Internal server error', data: {} });
//   }
// });

// module.exports = router;










// const express = require('express');
// const router = express.Router();

// router.get('/buy-sell-data/:tokenAddress', async (req, res) => {
//   try {
//     const { tokenAddress } = req.params;
//     const { db } = req.resources;
    
//     const client = await db.pool.connect();
    
//     try {
//       const buysResult = await client.query(`
//         SELECT 
//           id as "id", recipient, stableAmountIn as "stableAmountIn", 
//           tokenAmountOut as "tokenAmountOut", blockTimestamp as "blockTimestamp",
//           token, blockNumber as "blockNumber", logIndex as "logIndex",
//           newPrice as "newPrice"
//         FROM buys
//         WHERE token = $1
//         ORDER BY blockTimestamp DESC
//       `, [tokenAddress]);
      
//       const sellsResult = await client.query(`
//         SELECT 
//           id as "id", recipient, stableAmountOut as "stableAmountOut", 
//           tokenAmountIn as "tokenAmountIn", blockTimestamp as "blockTimestamp",
//           token, blockNumber as "blockNumber", logIndex as "logIndex",
//           newPrice as "newPrice"
//         FROM sells
//         WHERE token = $1
//         ORDER BY blockTimestamp DESC
//       `, [tokenAddress]);
      
//       res.json({
//         message: 'Data fetched successfully',
//         data: {
//           buys: buysResult.rows.map(row => ({ ...row, __typename: 'Buy' })),
//           sells: sellsResult.rows.map(row => ({ ...row, __typename: 'Sell' }))
//         }
//       });
      
//     } finally {
//       client.release();
//     }
    
//   } catch (error) {
//     console.error(error);
//     res.status(500).json({ message: 'Internal server error', data: {} });
//   }
// });

// router.get('/token-data/:tokenAddress', async (req, res) => {
//   try {
//     const { tokenAddress } = req.params;
//     const { db, cache } = req.resources;
    
//     const cached = cache.get(`token:${tokenAddress}`);
//     if (cached) {
//       return res.json({
//         message: 'Data fetched successfully',
//         data: { tokens: [cached] }
//       });
//     }
    
//     const client = await db.pool.connect();
    
//     try {
//       const result = await client.query(`
//         SELECT 
//           id, poolAddress as "poolAddress", name, symbol,
//           gLimitPercent as "gLimitPercent", gLimitPeriod as "gLimitPeriod",
//           wLimitPercent as "wLimitPercent", wLimitPeriod as "wLimitPeriod",
//           createdAt as "createdAt"
//         FROM tokens
//         WHERE id = $1
//       `, [tokenAddress]);
      
//       if (result.rows.length > 0) {
//         cache.set(`token:${tokenAddress}`, result.rows[0]);
//       }
      
//       res.json({
//         message: 'Data fetched successfully',
//         data: { tokens: result.rows }
//       });
      
//     } finally {
//       client.release();
//     }
    
//   } catch (error) {
//     console.error(error);
//     res.status(500).json({ message: 'Internal server error', data: {} });
//   }
// });

// router.get('/token-holders/:tokenAddress', async (req, res) => {
//   try {
//     const { tokenAddress } = req.params;
//     const { db } = req.resources;
    
//     const client = await db.pool.connect();
    
//     try {
//       const result = await client.query(`
//         SELECT 
//           address, 
//           token,
//           balance::text as balance
//         FROM tokenHolders
//         WHERE token = $1 AND balance > 0
//         ORDER BY balance DESC
//       `, [tokenAddress]);
      
//       res.json({
//         message: 'Data fetched successfully',
//         data: { tokenHolders: result.rows }
//       });
      
//     } finally {
//       client.release();
//     }
    
//   } catch (error) {
//     console.error(error);
//     res.status(500).json({ message: 'Internal server error', data: {} });
//   }
// });

// module.exports = router;
























const express = require('express');
const router = express.Router();

// const favoriteRoutes = require('./routes/favorite');
// const telegramRoutes = require('./routes/telegram');
// const configRoutes = require('./routes/config');

router.get('/buy-sell-data/:tokenAddress', async (req, res) => {
  try {
    const { tokenAddress } = req.params;
    const { db } = req.resources;
    
    const client = await db.pool.connect();
    
    try {
      const buysResult = await client.query(`
        SELECT 
          id as "id", recipient, stableAmountIn as "stableAmountIn", 
          tokenAmountOut as "tokenAmountOut", blockTimestamp as "blockTimestamp",
          token, blockNumber as "blockNumber", logIndex as "logIndex",
          newPrice as "newPrice"
        FROM buys
        WHERE token = $1
        ORDER BY blockTimestamp DESC
      `, [tokenAddress]);
      
      const sellsResult = await client.query(`
        SELECT 
          id as "id", recipient, stableAmountOut as "stableAmountOut", 
          tokenAmountIn as "tokenAmountIn", blockTimestamp as "blockTimestamp",
          token, blockNumber as "blockNumber", logIndex as "logIndex",
          newPrice as "newPrice"
        FROM sells
        WHERE token = $1
        ORDER BY blockTimestamp DESC
      `, [tokenAddress]);
      
      res.json({
        message: 'Data fetched successfully',
        data: {
          buys: buysResult.rows.map(row => ({ ...row, __typename: 'Buy' })),
          sells: sellsResult.rows.map(row => ({ ...row, __typename: 'Sell' }))
        }
      });
      
    } finally {
      client.release();
    }
    
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Internal server error', data: {} });
  }
});

router.get('/token-data/:tokenAddress', async (req, res) => {
  try {
    const { tokenAddress } = req.params;
    const { db, cache } = req.resources;
    
    const cached = cache.get(`token:${tokenAddress}`);
    if (cached) {
      return res.json({
        message: 'Data fetched successfully',
        data: { tokens: [cached] }
      });
    }
    
    const client = await db.pool.connect();
    
    try {
      const result = await client.query(`
        SELECT 
          id, poolAddress as "poolAddress", name, symbol,
          gLimitPercent as "gLimitPercent", gLimitPeriod as "gLimitPeriod",
          wLimitPercent as "wLimitPercent", wLimitPeriod as "wLimitPeriod",
          createdAt as "createdAt"
        FROM tokens
        WHERE id = $1
      `, [tokenAddress]);
      
      if (result.rows.length > 0) {
        cache.set(`token:${tokenAddress}`, result.rows[0]);
      }
      
      res.json({
        message: 'Data fetched successfully',
        data: { tokens: result.rows }
      });
      
    } finally {
      client.release();
    }
    
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Internal server error', data: {} });
  }
});

router.get('/token-holders/:tokenAddress', async (req, res) => {
  try {
    const { tokenAddress } = req.params;
    const { db } = req.resources;
    
    const client = await db.pool.connect();
    
    try {
      const result = await client.query(`
        SELECT 
          address, 
          token,
          balance::text as balance
        FROM tokenHolders
        WHERE token = $1 AND balance > 0
        ORDER BY balance DESC
      `, [tokenAddress]);
      
      res.json({
        message: 'Data fetched successfully',
        data: { tokenHolders: result.rows }
      });
      
    } finally {
      client.release();
    }
    
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Internal server error', data: {} });
  }
});

router.get('/tokens', async (req, res) => {
  try {
    const { db } = req.resources;
    const { limit = 100, offset = 0 } = req.query;
    
    const client = await db.pool.connect();
    
    try {
      const result = await client.query(`
        SELECT 
          id, poolAddress as "poolAddress", name, symbol,
          gLimitPercent as "gLimitPercent", gLimitPeriod as "gLimitPeriod",
          wLimitPercent as "wLimitPercent", wLimitPeriod as "wLimitPeriod",
          createdAt as "createdAt"
        FROM tokens
        ORDER BY createdAt DESC
        LIMIT $1 OFFSET $2
      `, [Number(limit), Number(offset)]);
      
      res.json({
        message: 'Data fetched successfully',
        data: { tokens: result.rows }
      });
      
    } finally {
      client.release();
    }
    
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Internal server error', data: {} });
  }
});

router.get('/recent-trades', async (req, res) => {
  try {
    const { db } = req.resources;
    const { limit = 20 } = req.query;
    
    const client = await db.pool.connect();
    
    try {
      const buysResult = await client.query(`
        SELECT 
          id, recipient, stableAmountIn as "stableAmountIn", 
          tokenAmountOut as "tokenAmountOut", blockTimestamp as "blockTimestamp",
          token, newPrice as "newPrice"
        FROM buys
        ORDER BY blockTimestamp DESC
        LIMIT $1
      `, [Number(limit)]);
      
      const sellsResult = await client.query(`
        SELECT 
          id, recipient, stableAmountOut as "stableAmountOut", 
          tokenAmountIn as "tokenAmountIn", blockTimestamp as "blockTimestamp",
          token, newPrice as "newPrice"
        FROM sells
        ORDER BY blockTimestamp DESC
        LIMIT $1
      `, [Number(limit)]);
      
      res.json({
        message: 'Data fetched successfully',
        data: {
          buys: buysResult.rows,
          sells: sellsResult.rows
        }
      });
      
    } finally {
      client.release();
    }
    
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Internal server error', data: {} });
  }
});

router.get('/token-stats/:tokenAddress', async (req, res) => {
  try {
    const { tokenAddress } = req.params;
    const { db } = req.resources;
    
    const client = await db.pool.connect();
    
    try {
      const statsResult = await client.query(`
        SELECT
          (SELECT COUNT(*) FROM buys WHERE token = $1) as "buyCount",
          (SELECT COALESCE(SUM(stableAmountIn), 0) FROM buys WHERE token = $1) as "totalBuyVolume",
          (SELECT COALESCE(SUM(tokenAmountOut), 0) FROM buys WHERE token = $1) as "totalTokensBought",
          (SELECT COUNT(*) FROM sells WHERE token = $1) as "sellCount",
          (SELECT COALESCE(SUM(stableAmountOut), 0) FROM sells WHERE token = $1) as "totalSellVolume",
          (SELECT COALESCE(SUM(tokenAmountIn), 0) FROM sells WHERE token = $1) as "totalTokensSold",
          (SELECT COUNT(*) FROM tokenHolders WHERE token = $1 AND balance > 0) as "holderCount"
      `, [tokenAddress]);
      
      res.json({
        message: 'Data fetched successfully',
        data: { stats: statsResult.rows[0] }
      });
      
    } finally {
      client.release();
    }
    
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Internal server error', data: {} });
  }
});

// router.use('/favorite', favoriteRoutes);
// router.use('/telegram', telegramRoutes);
// router.use('/config', configRoutes);

module.exports = router;