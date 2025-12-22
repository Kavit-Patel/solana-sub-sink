// const { startSink } = require('./sink/stream');
// const { startAPI } = require('./api/server');
// const Database = require('./lib/database');
// const Cache = require('./lib/cache');
// const RPCClient = require('./lib/rpc-client');
// require('dotenv').config();

// const sharedResources = {
//   db: null,
//   cache: null,
//   rpcClient: null
// };

// let apiServer = null;

// async function main() {
//   console.log(' Starting Solana Substreams Sink + API...\n');
  
//   try {
//     console.log(' Initializing database...');
//     sharedResources.db = new Database();
//     const connected = await sharedResources.db.testConnection();
//     if (!connected) {
//       throw new Error('Database connection failed - check logs above for details');
//     }
//     await sharedResources.db.initializeSchema();
    
//     sharedResources.cache = new Cache();
//     sharedResources.rpcClient = new RPCClient();

//     console.log('\n Starting API server...');
//     const port = process.env.PORT || 4000;
//     apiServer = startAPI(sharedResources, port);
    
//     console.log('\n Pre-loading pools from chain...');
//     global.sharedResources = sharedResources;

//     const poolCount = await sharedResources.rpcClient.preloadAllPools();
    
//     if (poolCount === 0) {
//       console.log(' WARNING: No pools preloaded!');
//       console.log('   Pools will be cached on first encounter.');
//       console.log('   Initial processing will be slow but will speed up over time.\n');
//     } else {
//       console.log(`    Ready with ${poolCount} pools cached\n`);
//     }
    
//     console.log(' Starting Substreams sink...');
//     startSink(sharedResources);
    
//     console.log('\n System running successfully!');
//     console.log(`   API: http://localhost:${port}`);
//     console.log('   Sink: Processing blocks...\n');
    
//   } catch (error) {
//     console.error(' Startup failed:', error);
//     process.exit(1);
//   }
// }

// // process.on('SIGINT', async () => {
// //   console.log('\n Shutting down gracefully...');
  
// //   if (apiServer) {
// //     await new Promise((resolve) => {
// //       apiServer.close(() => {
// //         console.log(' API server closed');
// //         resolve();
// //       });
// //     });
// //   }
  
// //   if (sharedResources.db) {
// //     await sharedResources.db.close();
// //   }
  
// //   process.exit(0);
// // });
// process.on('SIGINT', async () => {
//   console.log('\n Shutting down...');
  
//   if (apiServer) {
//     apiServer.close();
//   }
  
//   if (sharedResources.db) {
//     try {
//       await sharedResources.db.close();
//     } catch (e) {
//       console.log("Shutdown error :", e)
//     }
//   }
  
//   setTimeout(() => {
//     process.exit(0);
//   }, 500);
// });

// main();






















// require('dotenv').config();

// const { startSink } = require('./sink/stream');
// const { startAPI } = require('./api/server');
// const Database = require('./lib/database');
// const Cache = require('./lib/cache');

// // 🔴 IMPORTANT: rpc-client is NOW a functional module
// const rpcClient = require('./lib/rpc-client');

// const sharedResources = {
//   db: null,
//   cache: null,
//   rpcClient: null,
// };

// let apiServer = null;

// /* -------------------------------------------------------------------------- */
// /*                                   MAIN                                     */
// /* -------------------------------------------------------------------------- */

// async function main() {
//   console.log('\n🚀 Starting Solana Substreams Sink + API...\n');

//   try {
//     /* ----------------------------- DATABASE -------------------------------- */
//     console.log('📦 Initializing database...');
//     sharedResources.db = new Database();

//     const connected = await sharedResources.db.testConnection();
//     if (!connected) {
//       throw new Error('Database connection failed');
//     }

//     await sharedResources.db.initializeSchema();
//     console.log('✅ Database ready');

//     /* ------------------------------- CACHE --------------------------------- */
//     console.log('🧠 Initializing cache...');
//     sharedResources.cache = new Cache();

//     /* ------------------------------- RPC ----------------------------------- */
//     console.log('🌐 Initializing RPC client...');
//     sharedResources.rpcClient = rpcClient;

//     // Make globally visible (used inside rpc-client preload logging)
//     global.sharedResources = sharedResources;

//     /* ------------------------------- API ----------------------------------- */
//     console.log('\n🌍 Starting API server...');
//     const port = process.env.PORT || 4000;
//     apiServer = startAPI(sharedResources, port);
//     console.log(`✅ API listening on http://localhost:${port}`);

//     /* --------------------------- PRELOAD POOLS ----------------------------- */
//     console.log('\n🔄 Pre-loading pools from chain...');
//     const poolCount = await sharedResources.rpcClient.preloadAllPools();

//     if (poolCount === 0) {
//       console.log('⚠️  No pools preloaded');
//       console.log('   → Pools will load on-demand');
//       console.log('   → Initial indexing may be slow\n');
//     } else {
//       console.log(`✅ ${poolCount} pools cached\n`);
//     }

//     /* ------------------------------ SINK ----------------------------------- */
//     console.log('🛰️  Starting Substreams sink...');
//     startSink(sharedResources);

//     console.log('\n🎉 System running successfully!');
//     console.log(`   API  : http://localhost:${port}`);
//     console.log('   Sink : Processing blocks...\n');

//   } catch (error) {
//     console.error('\n❌ Startup failed');
//     console.error(error);
//     process.exit(1);
//   }
// }

// /* -------------------------------------------------------------------------- */
// /*                               SHUTDOWN                                     */
// /* -------------------------------------------------------------------------- */

// process.on('SIGINT', async () => {
//   console.log('\n🛑 Shutting down gracefully...');

//   try {
//     if (apiServer) {
//       console.log('🔌 Closing API server...');
//       apiServer.close();
//     }

//     if (sharedResources.db) {
//       console.log('📦 Closing database connection...');
//       await sharedResources.db.close();
//     }
//   } catch (err) {
//     console.error('⚠️ Shutdown error:', err);
//   }

//   setTimeout(() => {
//     console.log('👋 Exit complete');
//     process.exit(0);
//   }, 500);
// });

// /* -------------------------------------------------------------------------- */
// /*                                   START                                    */
// /* -------------------------------------------------------------------------- */

// main();






















// src/index.js
// Main entry point - initializes database, Prisma, cache, RPC, API, and sink

require('dotenv').config();

const { startSink } = require('./sink/stream');
const { startAPI } = require('./api/server');
const Database = require('./lib/database');
const Cache = require('./lib/cache');
const prisma = require('./lib/prisma');

// RPC client for Solana chain data
const rpcClient = require('./lib/rpc-client');

const sharedResources = {
  db: null,
  prisma: null,  // Added Prisma client
  cache: null,
  rpcClient: null,
};

let apiServer = null;

/* -------------------------------------------------------------------------- */
/*                                   MAIN                                     */
/* -------------------------------------------------------------------------- */

async function main() {
  console.log('\n🚀 Starting Solana Substreams Sink + API...\n');

  try {
    /* ----------------------------- DATABASE -------------------------------- */
    console.log('📦 Initializing database (pg Pool)...');
    sharedResources.db = new Database();

    const connected = await sharedResources.db.testConnection();
    if (!connected) {
      throw new Error('Database connection failed');
    }

    await sharedResources.db.initializeSchema();
    console.log('✅ pg Pool ready');

    /* ----------------------------- PRISMA ---------------------------------- */
    console.log('📦 Initializing Prisma client...');
    sharedResources.prisma = prisma;
    
    // Test Prisma connection
    await prisma.$connect();
    console.log('✅ Prisma client connected');

    /* ------------------------------- CACHE --------------------------------- */
    console.log('🧠 Initializing cache...');
    sharedResources.cache = new Cache();
    sharedResources.cache.startCleanup(60000); // Cleanup every 60 seconds
    console.log('✅ Cache ready');

    /* ------------------------------- RPC ----------------------------------- */
    console.log('🌐 Initializing RPC client...');
    sharedResources.rpcClient = rpcClient;

    // Make globally visible (used inside rpc-client preload logging)
    global.sharedResources = sharedResources;
    console.log('✅ RPC client ready');

    /* ------------------------------- API ----------------------------------- */
    console.log('\n🌍 Starting API server...');
    const port = process.env.PORT || 4000;
    apiServer = startAPI(sharedResources, port);
    console.log(`✅ API listening on http://localhost:${port}`);

    // Log available endpoints
    console.log('\n📡 Available API endpoints:');
    console.log('   Blockchain Data:');
    console.log('     GET  /api/buy-sell-data/:tokenAddress');
    console.log('     GET  /api/token-data/:tokenAddress');
    console.log('     GET  /api/token-holders/:tokenAddress');
    console.log('     GET  /api/tokens');
    console.log('     GET  /api/recent-trades');
    console.log('     GET  /api/token-stats/:tokenAddress');
    console.log('   App Data:');
    console.log('     GET  /api/favorite');
    console.log('     PUT  /api/favorite');
    console.log('     GET  /api/telegram/status');
    console.log('     POST /api/telegram/verify');
    console.log('     POST /api/telegram/disconnect');
    console.log('     PUT  /api/telegram/alerts');
    console.log('     GET  /api/config');
    console.log('     PUT  /api/config');
    console.log('   Health:');
    console.log('     GET  /health');
    console.log('     GET  /status/db');

    /* --------------------------- PRELOAD POOLS ----------------------------- */
    console.log('\n🔄 Pre-loading pools from chain...');
    const poolCount = await sharedResources.rpcClient.preloadAllPools();

    if (poolCount === 0) {
      console.log('⚠️  No pools preloaded');
      console.log('   → Pools will load on-demand');
      console.log('   → Initial indexing may be slow\n');
    } else {
      console.log(`✅ ${poolCount} pools cached\n`);
    }

    /* ------------------------------ SINK ----------------------------------- */
    console.log('🛰️  Starting Substreams sink...');
    startSink(sharedResources);

    console.log('\n🎉 System running successfully!');
    console.log(`   API  : http://localhost:${port}`);
    console.log('   Sink : Processing blocks...\n');

  } catch (error) {
    console.error('\n❌ Startup failed');
    console.error(error);
    process.exit(1);
  }
}

/* -------------------------------------------------------------------------- */
/*                               SHUTDOWN                                     */
/* -------------------------------------------------------------------------- */

async function gracefulShutdown() {
  console.log('\n🛑 Shutting down gracefully...');

  try {
    if (apiServer) {
      console.log('🔌 Closing API server...');
      apiServer.close();
    }

    if (sharedResources.prisma) {
      console.log('🔌 Disconnecting Prisma...');
      await sharedResources.prisma.$disconnect();
    }

    if (sharedResources.db) {
      console.log('🔌 Closing database pool...');
      await sharedResources.db.close();
    }
  } catch (err) {
    console.error('⚠️ Shutdown error:', err);
  }

  setTimeout(() => {
    console.log('👋 Exit complete');
    process.exit(0);
  }, 500);
}

process.on('SIGINT', gracefulShutdown);
process.on('SIGTERM', gracefulShutdown);

/* -------------------------------------------------------------------------- */
/*                                   START                                    */
/* -------------------------------------------------------------------------- */

main();