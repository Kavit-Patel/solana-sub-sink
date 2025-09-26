const { startSink } = require('./sink/stream');
const { startAPI } = require('./api/server');
const Database = require('./lib/database');
const Cache = require('./lib/cache');
const RPCClient = require('./lib/rpc-client');
require('dotenv').config();

const sharedResources = {
  db: null,
  cache: null,
  rpcClient: null
};

let apiServer = null;

async function main() {
  console.log(' Starting Solana Substreams Sink + API...\n');
  
  try {
    console.log(' Initializing database...');
    sharedResources.db = new Database();
    const connected = await sharedResources.db.testConnection();
    if (!connected) {
      throw new Error('Database connection failed - check logs above for details');
    }
    await sharedResources.db.initializeSchema();
    
    sharedResources.cache = new Cache();
    sharedResources.rpcClient = new RPCClient();

    console.log('\n Starting API server...');
    const port = process.env.PORT || 4000;
    apiServer = startAPI(sharedResources, port);
    
    console.log('\n Pre-loading pools from chain...');
    global.sharedResources = sharedResources;

    const poolCount = await sharedResources.rpcClient.preloadAllPools();
    
    if (poolCount === 0) {
      console.log(' WARNING: No pools preloaded!');
      console.log('   Pools will be cached on first encounter.');
      console.log('   Initial processing will be slow but will speed up over time.\n');
    } else {
      console.log(`    Ready with ${poolCount} pools cached\n`);
    }
    
    console.log(' Starting Substreams sink...');
    startSink(sharedResources);
    
    console.log('\n System running successfully!');
    console.log(`   API: http://localhost:${port}`);
    console.log('   Sink: Processing blocks...\n');
    
  } catch (error) {
    console.error(' Startup failed:', error);
    process.exit(1);
  }
}

// process.on('SIGINT', async () => {
//   console.log('\n Shutting down gracefully...');
  
//   if (apiServer) {
//     await new Promise((resolve) => {
//       apiServer.close(() => {
//         console.log(' API server closed');
//         resolve();
//       });
//     });
//   }
  
//   if (sharedResources.db) {
//     await sharedResources.db.close();
//   }
  
//   process.exit(0);
// });
process.on('SIGINT', async () => {
  console.log('\n Shutting down...');
  
  if (apiServer) {
    apiServer.close();
  }
  
  if (sharedResources.db) {
    try {
      await sharedResources.db.close();
    } catch (e) {
      console.log("Shutdown error :", e)
    }
  }
  
  setTimeout(() => {
    process.exit(0);
  }, 500);
});

main();