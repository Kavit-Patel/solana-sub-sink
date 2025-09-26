const { Connection, PublicKey } = require('@solana/web3.js');
const { Program, AnchorProvider } = require('@coral-xyz/anchor');
const idl = require('../src/idl/solana_launchpad.json');
require('dotenv').config();

async function testPreload() {
  console.log(' Testing Pool Preload...\n');
  
  const rpcUrl = process.env.SOLANA_RPC_URL1 || 'https://api.devnet.solana.com';
  const connection = new Connection(rpcUrl, 'confirmed');
  const programId = new PublicKey(process.env.PROGRAM_ID);
  
  console.log('Configuration:');
  console.log(`  RPC URL: ${rpcUrl}`);
  console.log(`  Program ID: ${programId.toString()}\n`);
  
  try {
    console.log('Method 1: Using getProgramAccounts...');
    const startTime = Date.now();
    
    const accounts = await connection.getProgramAccounts(programId, {
      dataSlice: {
        offset: 0,
        length: 0
      }
    });
    
    console.log(`  Found ${accounts.length} accounts in ${Date.now() - startTime}ms`);
    
    if (accounts.length > 0) {
      console.log(`  First account: ${accounts[0].pubkey.toString().slice(0, 8)}...`);
      console.log(`  Data size: ${accounts[0].account.data.length} bytes`);
    }
    
    console.log('\nMethod 2: Using Anchor program.account.pool.all()...');
    const provider = new AnchorProvider(connection, {} , {});
    const program = new Program(idl, programId, provider);
    
    try {
      const startTime2 = Date.now();
      const pools = await program.account.pool.all();
      console.log(`  Found ${pools.length} pools via Anchor in ${Date.now() - startTime2}ms`);
      
      if (pools.length > 0) {
        const firstPool = pools[0];
        console.log(`\n  Sample pool data:`);
        console.log(`    Address: ${firstPool.publicKey.toString()}`);
        console.log(`    Project Mint: ${firstPool.account.projectMint.toString()}`);
        console.log(`    Symbol: ${firstPool.account.params?.symbol || 'N/A'}`);
        console.log(`    Name: ${firstPool.account.params?.name || 'N/A'}`);
      }
      
      return pools;
    } catch (anchorError) {
      console.error('  Anchor method failed:', anchorError.message);
      
      console.log('\nMethod 3: Manual parsing fallback...');
      const poolCache = new Map();
      
      for (const account of accounts.slice(0, 5)) { 
        try {
          const pool = await program.account.pool.fetch(account.pubkey);
          poolCache.set(account.pubkey.toString(), {
            projectMint: pool.projectMint.toString(),
            name: pool.params?.name || 'Unknown',
            symbol: pool.params?.symbol || 'UNK'
          });
          console.log(`  Parsed pool: ${account.pubkey.toString().slice(0, 8)}...`);
        } catch (e) {
          console.log(`  Failed to parse: ${account.pubkey.toString().slice(0, 8)}...`);
        }
      }
      
      console.log(`\n  Successfully parsed ${poolCache.size} pools`);
    }
    
  } catch (error) {
    console.error('\n Error:', error.message);
    console.error('Stack:', error.stack);
  }
}

testPreload();