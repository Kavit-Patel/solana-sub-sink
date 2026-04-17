'use strict';

const { Connection, PublicKey, Keypair } = require('@solana/web3.js');
const { AnchorProvider, Program } = require('@coral-xyz/anchor');
const crypto = require('crypto');
const idl = require('../idl/solana_launchpad.json');
const bs58 = require('bs58');
const bs58Encode = bs58.encode || bs58.default.encode;

const RPC_URLS = [
  process.env.SOLANA_RPC_URL1,
  process.env.SOLANA_RPC_URL2,
  process.env.SOLANA_RPC_URL3,
].filter(Boolean);

if (RPC_URLS.length === 0) {
  throw new Error('[RPC] No SOLANA_RPC_URL configured');
}

const PROGRAM_ID = new PublicKey(process.env.PROGRAM_ID);

let rpcIndex = 0;

const anchorConnection = new Connection(RPC_URLS[0], 'confirmed');

const dummyWallet = {
  publicKey: Keypair.generate().publicKey,
  signTransaction: async (tx) => tx,
  signAllTransactions: async (txs) => txs,
};

const provider = new AnchorProvider(anchorConnection, dummyWallet, {
  commitment: 'confirmed',
});

const program = new Program(idl, provider);

const poolCache = new Map();

function getRawConnection() {
  const url = RPC_URLS[rpcIndex];
  rpcIndex = (rpcIndex + 1) % RPC_URLS.length;

  console.log(`[RPC] Raw RPC → ${url}`);
  return new Connection(url, 'confirmed');
}

function getAccountDiscriminator(accountName) {
  return crypto
    .createHash('sha256')
    .update(`account:${accountName}`)
    .digest()
    .slice(0, 8);
}

async function preloadAllPools() {

  const connection = getRawConnection();

  let accounts;
  try {
    const discriminator = getAccountDiscriminator('Pool');

    accounts = await connection.getProgramAccounts(PROGRAM_ID, {
      filters: [
        {
          memcmp: {
            offset: 0,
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

  return success;
}

async function fetchPoolMetadata(poolAddress) {
  console.log(`[POOL] Fetch request: ${poolAddress}`);

  if (poolCache.has(poolAddress)) {
    console.log('[POOL] Cache HIT');
    return poolCache.get(poolAddress);
  }

  const poolKey = new PublicKey(poolAddress);

  let accountInfo;
  const maxRetries = 3;
  for (let attempt = 1; attempt <= maxRetries; attempt++) {
    try {
      accountInfo = await anchorConnection.getAccountInfo(poolKey);
      break;
    } catch (err) {
      console.error(`[POOL] getAccountInfo RPC failed (attempt ${attempt}/${maxRetries})`);
      console.error(err);
      if (attempt < maxRetries) {
        const delay = attempt * 2000;
        console.log(`[POOL] Retrying in ${delay}ms...`);
        await new Promise(resolve => setTimeout(resolve, delay));
      }
    }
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

function cacheFallback(poolAddress, reason) {
  const fallback = {
    projectMint: null,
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

module.exports = {
  preloadAllPools,
  fetchPoolMetadata,
  poolCache,
};
