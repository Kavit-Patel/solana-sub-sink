// const { Connection, PublicKey } = require('@solana/web3.js');
// const { Program, AnchorProvider } = require('@coral-xyz/anchor');
// const { Keypair } = require('@solana/web3.js');
// const idl = require('../idl/solana_launchpad.json');


// class RPCClient {
//   constructor() {
//     const rpcUrls = [
//       process.env.SOLANA_RPC_URL1,
//       process.env.SOLANA_RPC_URL2,
//       process.env.SOLANA_RPC_URL3,
//     ].filter(url => url && url.trim() !== '');
    
//     this.connections = rpcUrls.map(url => new Connection(url, 'confirmed'));
//     this.currentIndex = 0;
//     this.programId = new PublicKey(process.env.PROGRAM_ID);
//     this.poolCache = new Map();
//     this.provider = null;
//     this.program = null;
//   }

//   getConnection() {
//     const connection = this.connections[this.currentIndex];
//     this.currentIndex = (this.currentIndex + 1) % this.connections.length;
//     return connection;
//   }

// //   getProgram() {
// //   if (!this.program) {
// //     const connection = this.getConnection();
// //     const dummyWallet = {
// //       publicKey: Keypair.generate().publicKey,
// //       signTransaction: async (tx) => tx,
// //       signAllTransactions: async (txs) => txs,
// //     };
// //     this.provider = new AnchorProvider(connection, dummyWallet, { commitment: 'confirmed' });
// //     // this.program = new Program(idl, this.programId, this.provider);
// //     new Program(idl, this.provider)
// //   }
// //   return this.program;
// // }

// getProgram() {
//   if (!this.program) {
//     const connection = this.getConnection();
//     const dummyWallet = {
//       publicKey: Keypair.generate().publicKey,
//       signTransaction: async (tx) => tx,
//       signAllTransactions: async (txs) => txs,
//     };
//     this.provider = new AnchorProvider(connection, dummyWallet, { commitment: 'confirmed' });
//     this.program = new Program(idl, this.provider);  // ← Only 2 arguments!
//   }
//   return this.program;
// }

//   async preloadAllPools() {
//     console.log(' Pre-loading all pools from chain...');
    
//     try {
//       const connection = this.getConnection();

//       const accounts = await connection.getProgramAccounts(this.programId, {
//   filters: [
//     {
//       dataSize: 683  // Only get pool accounts
//     }
//   ]
// });
// console.log(`   Found ${accounts.length} pool accounts`);
      
//       let successCount = 0;
//       let failCount = 0;
      
//       for (const account of accounts) {

//         try {
//           const poolData = await this.fetchPoolMetadataForPreload(account.pubkey.toString());
//           if (poolData) {
//             successCount++;
//             if (successCount % 10 === 0) {
//               console.log(`   Loaded ${successCount} pools...`);
//             }
//           } else {
//             failCount++;
//           }
//         } catch (e) {
//           failCount++;
//         }
//       }
      
//       console.log(` Pre-loaded ${successCount} pools into cache`);
//       if (failCount > 0) {
//         console.log(`   (Skipped ${failCount} non-pool or incompatible accounts)`);
//       }
      
//       return successCount;
//     } catch (error) {
//       console.error(' Failed to preload pools:', error.message);
//       console.log('   Will fetch pools on-demand instead');
//       return 0;
//     }
//   }

//   async fetchPoolMetadataForPreload(poolAddress) {
//     if (this.poolCache.has(poolAddress)) {
//       return this.poolCache.get(poolAddress);
//     }
    
//     try {
//       const connection = this.getConnection();
//       console.log('Connection endpoint:', connection.rpcEndpoint);
//       const poolKey = new PublicKey(poolAddress);
//       console.log('Pool key:', poolKey.toString());
//       const accountInfo = await connection.getAccountInfo(poolKey);
//       if (!accountInfo || !accountInfo.data) {
//         return null;
//       }
//       console.log("ai",accountInfo);
      
//       try {
//         if (!this.program) {
//           const dummyWallet = {
//             publicKey: Keypair.generate().publicKey,
//             signTransaction: async (tx) => tx,
//             signAllTransactions: async (txs) => txs,
//           };
//           this.provider = new AnchorProvider(connection, dummyWallet, { commitment: 'confirmed' });
//           this.program = new Program(idl, this.provider);
//         }

//         const pool = await this.program.account.pool.fetch(poolKey);
//         const poolData = {
//           projectMint: pool.projectMint?.toString() || poolAddress,
//           name: pool.params?.name || 'Unknown',
//           symbol: pool.params?.symbol || 'UNK',
//           gLimitPeriod: (pool.limits?.gLimitPeriod || 0).toString(),
//           gLimitPercent: (pool.limits?.gLimitPercent || 0).toString(),
//           wLimitPeriod: (pool.limits?.wLimitPeriod || 0).toString(),
//           wLimitPercent: (pool.limits?.wLimitPercent || 0).toString(),
//         };
//         console.log("pooldata ",poolData);
        
//         this.poolCache.set(poolAddress, poolData);
//         console.log(`   [RPC] Cached pool ${poolAddress.slice(0, 8)}... (total: ${this.poolCache.size})`);
//         if (global.sharedResources && global.sharedResources.cache) {
//           global.sharedResources.cache.set(`pool:${poolAddress}`, poolData);
//         }
//         return poolData;
//       } catch (parseError) {
//         const fallbackData = {
//           projectMint: poolAddress,
//           name: 'Legacy Pool',
//           symbol: 'LEGACY',
//           gLimitPeriod: '0',
//           gLimitPercent: '0',
//           wLimitPeriod: '0',
//           wLimitPercent: '0'
//         };
        
//         this.poolCache.set(poolAddress, fallbackData);
//         return fallbackData;
//       }
//     } catch (error) {
//       return null;
//     }
//   }

//   async fetchPoolMetadata(poolAddress) {
//     const cached = this.poolCache.get(poolAddress);
//     // console.log(`   [RPC] fetchPoolMetadata called for ${poolAddress.slice(0, 8)}...`);
//     // console.log(`   [RPC] poolCache.has(${poolAddress.slice(0, 8)}...): ${this.poolCache.has(poolAddress)}`);
//     // console.log(`   [RPC] poolCache size: ${this.poolCache.size}`);
//     if (cached) {
//     // console.log(`   [RPC]  Found in poolCache, returning cached data`);
//       return cached;
//     }
    
//     const startTime = Date.now();
//     console.log(`    Fetching pool ${poolAddress.slice(0, 8)}...`);
    
//     try {
//       const program = this.getProgram();
//       const poolKey = new PublicKey(poolAddress);
//       const pool = await program.account.pool.fetch(poolKey);
//          console.log(`    [DEBUG] pool.projectMint = ${pool.projectMint?.toString()}`);
//       const poolData = {
//         projectMint: pool.projectMint.toString(),
//         name: pool.params?.name || 'Unknown',
//         symbol: pool.params?.symbol || 'UNK',
//         gLimitPeriod: (pool.limits?.gLimitPeriod || 0).toString(),
//         gLimitPercent: (pool.limits?.gLimitPercent || 0).toString(),
//         wLimitPeriod: (pool.limits?.wLimitPeriod || 0).toString(),
//         wLimitPercent: (pool.limits?.wLimitPercent || 0).toString(),
//       };
      
//       this.poolCache.set(poolAddress, poolData);
//       console.log(`    Cached pool ${poolAddress.slice(0, 8)}... (took ${Date.now() - startTime}ms)`);
      
//       return poolData;
//     } catch (error) {
//       console.error(`    Failed to fetch pool: ${error.message}`);
      
//       const fallbackData = {
//         projectMint: poolAddress,
//         name: 'Unknown',
//         symbol: 'UNK',
//         gLimitPeriod: '0',
//         gLimitPercent: '0',
//         wLimitPeriod: '0',
//         wLimitPercent: '0'
//       };
      
//       this.poolCache.set(poolAddress, fallbackData);
//       return fallbackData;
//     }
//   }
// }

// module.exports = RPCClient;





















'use strict';

const { Connection, PublicKey, Keypair } = require('@solana/web3.js');
const { AnchorProvider, Program } = require('@coral-xyz/anchor');
const crypto = require('crypto');
const idl = require('../idl/solana_launchpad.json');
const bs58 = require('bs58');
const bs58Encode = bs58.encode || bs58.default.encode;

/* -------------------------------------------------------------------------- */
/*                                  CONFIG                                    */
/* -------------------------------------------------------------------------- */

const RPC_URLS = [
  process.env.SOLANA_RPC_URL1,
  process.env.SOLANA_RPC_URL2,
  process.env.SOLANA_RPC_URL3,
].filter(Boolean);

if (RPC_URLS.length === 0) {
  throw new Error('[RPC] No SOLANA_RPC_URL configured');
}

const PROGRAM_ID = new PublicKey(process.env.PROGRAM_ID);

/* -------------------------------------------------------------------------- */
/*                              INTERNAL STATE                                 */
/* -------------------------------------------------------------------------- */

let rpcIndex = 0;

// Stable connection for Anchor (CRITICAL)
const anchorConnection = new Connection(RPC_URLS[0], 'confirmed');

// Dummy wallet (read-only Anchor usage)
const dummyWallet = {
  publicKey: Keypair.generate().publicKey,
  signTransaction: async (tx) => tx,
  signAllTransactions: async (txs) => txs,
};

const provider = new AnchorProvider(anchorConnection, dummyWallet, {
  commitment: 'confirmed',
});

const program = new Program(idl, provider);

// In-memory cache
const poolCache = new Map();

/* -------------------------------------------------------------------------- */
/*                               UTILITIES                                     */
/* -------------------------------------------------------------------------- */

function getRawConnection() {
  const url = RPC_URLS[rpcIndex];
  rpcIndex = (rpcIndex + 1) % RPC_URLS.length;

  console.log(`[RPC] Raw RPC → ${url}`);
  return new Connection(url, 'confirmed');
}

/**
 * Anchor account discriminator (modern & correct)
 * First 8 bytes of sha256("account:<name>")
 */
function getAccountDiscriminator(accountName) {
  return crypto
    .createHash('sha256')
    .update(`account:${accountName}`)
    .digest()
    .slice(0, 8);
}

/* -------------------------------------------------------------------------- */
/*                           PRELOAD ALL POOLS                                  */
/* -------------------------------------------------------------------------- */

async function preloadAllPools() {
  console.log('═══════════════════════════════════════════════');
  console.log('[PRELOAD] Starting pool preload');
  console.log('[PRELOAD] Program ID:', PROGRAM_ID.toBase58());
  console.log('═══════════════════════════════════════════════');

  const connection = getRawConnection();

  let accounts;
  try {
    const discriminator = getAccountDiscriminator('pool');

    accounts = await connection.getProgramAccounts(PROGRAM_ID, {
      filters: [
        {
          memcmp: {
            offset: 0,
            // bytes: discriminator.toString('base64'),
            // bytes: bs58.encode(discriminator),
            bytes: bs58Encode(discriminator),
          },
        },
      ],
    });

    console.log(`[PRELOAD] Found ${accounts.length} candidate pool accounts`);
  } catch (err) {
    console.error('[PRELOAD] getProgramAccounts failed');
    console.error(err);
    return 0;
  }

  let success = 0;
  let failed = 0;

  for (const { pubkey } of accounts) {
    try {
      await fetchPoolMetadata(pubkey.toBase58());
      success++;

      if (success % 10 === 0) {
        console.log(`[PRELOAD] Cached ${success} pools`);
      }
    } catch (err) {
      failed++;
      console.warn(`[PRELOAD] Skipped ${pubkey.toBase58()}`);
    }
  }

  console.log('═══════════════════════════════════════════════');
  console.log(`[PRELOAD] Done | success=${success}, failed=${failed}`);
  console.log('═══════════════════════════════════════════════');

  return success;
}

/* -------------------------------------------------------------------------- */
/*                        FETCH SINGLE POOL METADATA                            */
/* -------------------------------------------------------------------------- */

async function fetchPoolMetadata(poolAddress) {
  console.log('───────────────────────────────────────────────');
  console.log(`[POOL] Fetch request: ${poolAddress}`);

  if (poolCache.has(poolAddress)) {
    console.log('[POOL] Cache HIT');
    return poolCache.get(poolAddress);
  }

  const poolKey = new PublicKey(poolAddress);

  /* ------------------------- RAW ACCOUNT VALIDATION ------------------------ */

  let accountInfo;
  try {
    accountInfo = await anchorConnection.getAccountInfo(poolKey);
  } catch (err) {
    console.error('[POOL] getAccountInfo RPC failed');
    console.error(err);
  }

  if (!accountInfo) {
    console.warn('[POOL] Account does not exist');
    return cacheFallback(poolAddress, 'Account not found');
  }

  if (!accountInfo.owner.equals(PROGRAM_ID)) {
    console.warn('[POOL] Account owner mismatch');
    console.warn(`[POOL] Owner: ${accountInfo.owner.toBase58()}`);
    return cacheFallback(poolAddress, 'Invalid owner');
  }

  /* ----------------------------- ANCHOR FETCH ------------------------------ */

  try {
    console.log('[POOL] Fetching via Anchor');
    console.log('[POOL] Anchor RPC:', anchorConnection.rpcEndpoint);

    const pool = await program.account.pool.fetch(poolKey);

    const poolData = {
      projectMint: pool.projectMint?.toString() ?? poolAddress,
      name: pool.params?.name ?? 'Unknown',
      symbol: pool.params?.symbol ?? 'UNK',
      gLimitPeriod: String(pool.limits?.gLimitPeriod ?? 0),
      gLimitPercent: String(pool.limits?.gLimitPercent ?? 0),
      wLimitPeriod: String(pool.limits?.wLimitPeriod ?? 0),
      wLimitPercent: String(pool.limits?.wLimitPercent ?? 0),
    };

    poolCache.set(poolAddress, poolData);

    if (global.sharedResources?.cache) {
      global.sharedResources.cache.set(`pool:${poolAddress}`, poolData);
    }

    console.log('[POOL] Anchor fetch OK');
    console.log(poolData);

    return poolData;
  } catch (err) {
    console.error('[POOL] Anchor fetch FAILED');
    console.error(err);
    return cacheFallback(poolAddress, 'Anchor decode failed');
  }
}

/* -------------------------------------------------------------------------- */
/*                               FALLBACK                                      */
/* -------------------------------------------------------------------------- */

function cacheFallback(poolAddress, reason) {
  const fallback = {
    projectMint: poolAddress,
    name: 'Unknown',
    symbol: 'UNK',
    gLimitPeriod: '0',
    gLimitPercent: '0',
    wLimitPeriod: '0',
    wLimitPercent: '0',
    _fallbackReason: reason,
  };

  poolCache.set(poolAddress, fallback);

  console.warn('[POOL] Fallback cached:', reason);
  return fallback;
}

/* -------------------------------------------------------------------------- */
/*                                   EXPORTS                                   */
/* -------------------------------------------------------------------------- */

module.exports = {
  preloadAllPools,
  fetchPoolMetadata,
  poolCache,
};
