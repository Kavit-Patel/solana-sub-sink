require('dotenv').config();

const { startSink } = require('./sink/stream');
const { startAPI } = require('./api/server');
const Database = require('./lib/database');
const Cache = require('./lib/cache');

const rpcClient = require('./lib/rpc-client');

const sharedResources = {
  db: null,
  cache: null,
  rpcClient: null,
};

let apiServer = null;

async function main() {
  console.log('\n Starting Solana Substreams Sink + API...\n');

  try {
    console.log(' Initializing database (pg Pool)...');
    sharedResources.db = new Database();

    const connected = await sharedResources.db.testConnection();
    if (!connected) {
      throw new Error('Database connection failed');
    }

    await sharedResources.db.initializeSchema();
    console.log(' pg Pool ready');

    console.log(' Initializing cache...');
    sharedResources.cache = new Cache();
    sharedResources.cache.startCleanup(60000);
    console.log(' Cache ready');

    console.log(' Initializing RPC client...');
    sharedResources.rpcClient = rpcClient;

    global.sharedResources = sharedResources;
    console.log(' RPC client ready');

    console.log('\n Starting API server...');
    const port = process.env.PORT || 4000;
    apiServer = startAPI(sharedResources, port);
    console.log(` API listening on http://localhost:${port}`);

    console.log('\n📡 Available API endpoints:');
    console.log('   Blockchain Data:');
    console.log('     GET  /api/buy-sell-data/:tokenAddress');
    console.log('     GET  /api/token-data/:tokenAddress');
    console.log('     GET  /api/token-holders/:tokenAddress');
    console.log('     GET  /api/tokens');
    console.log('     GET  /api/recent-trades');
    console.log('     GET  /api/token-stats/:tokenAddress');
    console.log('   Health:');
    console.log('     GET  /health');
    console.log('     GET  /status/db');

    console.log('\n Pre-loading pools from chain...');
    const poolCount = await sharedResources.rpcClient.preloadAllPools();

    if (poolCount === 0) {
      console.log('  No pools preloaded');
      console.log('   → Pools will load on-demand');
      console.log('   → Initial indexing may be slow\n');
    } else {
      console.log(` ${poolCount} pools cached\n`);
    }

    console.log('  Starting Substreams sink...');
    // startSink(sharedResources);
    if (process.env.SERVER_ONLY !== 'true') {
      console.log('  Starting Substreams sink...');
      startSink(sharedResources);
    } else {
      console.log('  SERVER_ONLY mode - Skipping Substreams sink');
    }

    console.log('\n System running successfully!');
    console.log(`   API  : http://localhost:${port}`);
    // console.log('   Sink : Processing blocks...\n');

  } catch (error) {
    console.error('\n Startup failed');
    console.error(error);
    process.exit(1);
  }
}

async function gracefulShutdown() {
  console.log('\n Shutting down gracefully...');

  try {
    if (apiServer) {
      console.log('🔌 Closing API server...');
      apiServer.close();
    }

    if (sharedResources.db) {
      console.log(' Closing database pool...');
      await sharedResources.db.close();
    }
  } catch (err) {
    console.error(' Shutdown error:', err);
  }

  setTimeout(() => {
    console.log(' Exit complete');
    process.exit(0);
  }, 500);
}

process.on('SIGINT', gracefulShutdown);
process.on('SIGTERM', gracefulShutdown);

main();