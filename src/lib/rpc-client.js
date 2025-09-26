const { Connection, PublicKey } = require('@solana/web3.js');
const { Program, AnchorProvider } = require('@coral-xyz/anchor');
const { Keypair } = require('@solana/web3.js');
const idl = require('../idl/solana_launchpad.json');


class RPCClient {
  constructor() {
    const rpcUrls = [
      process.env.SOLANA_RPC_URL1,
      process.env.SOLANA_RPC_URL2,
      process.env.SOLANA_RPC_URL3,
    ].filter(url => url && url.trim() !== '');
    
    this.connections = rpcUrls.map(url => new Connection(url, 'confirmed'));
    this.currentIndex = 0;
    this.programId = new PublicKey(process.env.PROGRAM_ID);
    this.poolCache = new Map();
    this.provider = null;
    this.program = null;
  }

  getConnection() {
    const connection = this.connections[this.currentIndex];
    this.currentIndex = (this.currentIndex + 1) % this.connections.length;
    return connection;
  }

  getProgram() {
  if (!this.program) {
    const connection = this.getConnection();
    const dummyWallet = {
      publicKey: Keypair.generate().publicKey,
      signTransaction: async (tx) => tx,
      signAllTransactions: async (txs) => txs,
    };
    this.provider = new AnchorProvider(connection, dummyWallet, { commitment: 'confirmed' });
    this.program = new Program(idl, this.programId, this.provider);
  }
  return this.program;
}

  async preloadAllPools() {
    console.log(' Pre-loading all pools from chain...');
    
    try {
      const connection = this.getConnection();

      const accounts = await connection.getProgramAccounts(this.programId, {
  filters: [
    {
      dataSize: 683  // Only get pool accounts
    }
  ]
});
console.log(`   Found ${accounts.length} pool accounts`);
      
      let successCount = 0;
      let failCount = 0;
      
      for (const account of accounts) {

        try {
          const poolData = await this.fetchPoolMetadataForPreload(account.pubkey.toString());
          if (poolData) {
            successCount++;
            if (successCount % 10 === 0) {
              console.log(`   Loaded ${successCount} pools...`);
            }
          } else {
            failCount++;
          }
        } catch (e) {
          failCount++;
        }
      }
      
      console.log(` Pre-loaded ${successCount} pools into cache`);
      if (failCount > 0) {
        console.log(`   (Skipped ${failCount} non-pool or incompatible accounts)`);
      }
      
      return successCount;
    } catch (error) {
      console.error(' Failed to preload pools:', error.message);
      console.log('   Will fetch pools on-demand instead');
      return 0;
    }
  }

  async fetchPoolMetadataForPreload(poolAddress) {
    if (this.poolCache.has(poolAddress)) {
      return this.poolCache.get(poolAddress);
    }
    
    try {
      const connection = this.getConnection();
      const poolKey = new PublicKey(poolAddress);
      const accountInfo = await connection.getAccountInfo(poolKey);
      if (!accountInfo || !accountInfo.data) {
        return null;
      }
      
      try {
        if (!this.program) {
          const dummyWallet = {
            publicKey: Keypair.generate().publicKey,
            signTransaction: async (tx) => tx,
            signAllTransactions: async (txs) => txs,
          };
          this.provider = new AnchorProvider(connection, dummyWallet, { commitment: 'confirmed' });
          this.program = new Program(idl, this.provider);
        }

        const pool = await this.program.account.pool.fetch(poolKey);
        const poolData = {
          projectMint: pool.projectMint?.toString() || poolAddress,
          name: pool.params?.name || 'Unknown',
          symbol: pool.params?.symbol || 'UNK',
          gLimitPeriod: (pool.limits?.gLimitPeriod || 0).toString(),
          gLimitPercent: (pool.limits?.gLimitPercent || 0).toString(),
          wLimitPeriod: (pool.limits?.wLimitPeriod || 0).toString(),
          wLimitPercent: (pool.limits?.wLimitPercent || 0).toString(),
        };
        
        this.poolCache.set(poolAddress, poolData);
        console.log(`   [RPC] Cached pool ${poolAddress.slice(0, 8)}... (total: ${this.poolCache.size})`);
        if (global.sharedResources && global.sharedResources.cache) {
          global.sharedResources.cache.set(`pool:${poolAddress}`, poolData);
        }
        return poolData;
      } catch (parseError) {
        const fallbackData = {
          projectMint: poolAddress,
          name: 'Legacy Pool',
          symbol: 'LEGACY',
          gLimitPeriod: '0',
          gLimitPercent: '0',
          wLimitPeriod: '0',
          wLimitPercent: '0'
        };
        
        this.poolCache.set(poolAddress, fallbackData);
        return fallbackData;
      }
    } catch (error) {
      return null;
    }
  }

  async fetchPoolMetadata(poolAddress) {
    const cached = this.poolCache.get(poolAddress);
    // console.log(`   [RPC] fetchPoolMetadata called for ${poolAddress.slice(0, 8)}...`);
    // console.log(`   [RPC] poolCache.has(${poolAddress.slice(0, 8)}...): ${this.poolCache.has(poolAddress)}`);
    // console.log(`   [RPC] poolCache size: ${this.poolCache.size}`);
    if (cached) {
    // console.log(`   [RPC]  Found in poolCache, returning cached data`);
      return cached;
    }
    
    const startTime = Date.now();
    console.log(`    Fetching pool ${poolAddress.slice(0, 8)}...`);
    
    try {
      const program = this.getProgram();
      const poolKey = new PublicKey(poolAddress);
      const pool = await program.account.pool.fetch(poolKey);
      
      const poolData = {
        projectMint: pool.projectMint.toString(),
        name: pool.params?.name || 'Unknown',
        symbol: pool.params?.symbol || 'UNK',
        gLimitPeriod: (pool.limits?.gLimitPeriod || 0).toString(),
        gLimitPercent: (pool.limits?.gLimitPercent || 0).toString(),
        wLimitPeriod: (pool.limits?.wLimitPeriod || 0).toString(),
        wLimitPercent: (pool.limits?.wLimitPercent || 0).toString(),
      };
      
      this.poolCache.set(poolAddress, poolData);
      console.log(`    Cached pool ${poolAddress.slice(0, 8)}... (took ${Date.now() - startTime}ms)`);
      
      return poolData;
    } catch (error) {
      console.error(`    Failed to fetch pool: ${error.message}`);
      
      const fallbackData = {
        projectMint: poolAddress,
        name: 'Unknown',
        symbol: 'UNK',
        gLimitPeriod: '0',
        gLimitPercent: '0',
        wLimitPeriod: '0',
        wLimitPercent: '0'
      };
      
      this.poolCache.set(poolAddress, fallbackData);
      return fallbackData;
    }
  }
}

module.exports = RPCClient;