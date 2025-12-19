// test-rpc.js - Run with: node test-rpc.js
const { Connection, PublicKey } = require('@solana/web3.js');
const { Program, AnchorProvider } = require('@coral-xyz/anchor');
const { Keypair } = require('@solana/web3.js');
// const idl = require('./src/idl/solana_launchpad.json');
const idl = require('./idl/solana_launchpad.json');

async function test() {
  const connection = new Connection(process.env.SOLANA_RPC_URL1 || 'https://api.devnet.solana.com', 'confirmed');
  const programId = new PublicKey(process.env.PROGRAM_ID || 'J55RPEwnP7oYEUb2rAyp2YCgDjDHfEpaegueH2BA6M2b');
  const poolAddress = '8eFyTptv7EYLBokJGqXESxXTAZXKYQf37XrCz1PfVqF7';

  console.log('=== DEBUG INFO ===');
  console.log('1. Anchor version:', require('@coral-xyz/anchor/package.json').version);
  console.log('2. Program ID:', programId.toString());
  console.log('3. IDL address:', idl.address || idl.metadata?.address || 'NOT SET');
  console.log('4. IDL has accounts:', !!idl.accounts);
  console.log('5. Pool account type exists:', idl.accounts?.some(a => a.name === 'pool' || a.name === 'Pool'));
  
  // Test 1: Raw account fetch
  console.log('\n=== TEST 1: Raw Account Fetch ===');
  try {
    const accountInfo = await connection.getAccountInfo(new PublicKey(poolAddress));
    console.log('Account exists:', !!accountInfo);
    console.log('Data length:', accountInfo?.data?.length);
    console.log('First 100 bytes (hex):', accountInfo?.data?.slice(0, 100).toString('hex'));
  } catch (e) {
    console.log('Raw fetch failed:', e.message);
  }

  // Test 2: Program creation
  console.log('\n=== TEST 2: Program Creation ===');
  try {
    const dummyWallet = {
      publicKey: Keypair.generate().publicKey,
      signTransaction: async (tx) => tx,
      signAllTransactions: async (txs) => txs,
    };
    const provider = new AnchorProvider(connection, dummyWallet, { commitment: 'confirmed' });
    
    // Try different constructor signatures
    console.log('Trying: new Program(idl, provider)...');
    const program1 = new Program(idl, provider);
    console.log('Success! program.account.pool:', !!program1.account?.pool);
  } catch (e) {
    console.log('Failed:', e.message);
    
    try {
      const dummyWallet = {
        publicKey: Keypair.generate().publicKey,
        signTransaction: async (tx) => tx,
        signAllTransactions: async (txs) => txs,
      };
      const provider = new AnchorProvider(connection, dummyWallet, { commitment: 'confirmed' });
      
      console.log('\nTrying: new Program(idl, programId, provider)...');
      const program2 = new Program(idl, programId, provider);
      console.log('Success! program.account.pool:', !!program2.account?.pool);
    } catch (e2) {
      console.log('Failed:', e2.message);
    }
  }

  // Test 3: Fetch pool with working method
  console.log('\n=== TEST 3: Pool Fetch ===');
  try {
    const dummyWallet = {
      publicKey: Keypair.generate().publicKey,
      signTransaction: async (tx) => tx,
      signAllTransactions: async (txs) => txs,
    };
    const provider = new AnchorProvider(connection, dummyWallet, { commitment: 'confirmed' });
    const program = new Program(idl, provider);
    
    const pool = await program.account.pool.fetch(new PublicKey(poolAddress));
    console.log('Pool fetched successfully!');
    console.log('projectMint:', pool.projectMint?.toString());
    console.log('params.name:', pool.params?.name);
    console.log('params.symbol:', pool.params?.symbol);
  } catch (e) {
    console.log('Pool fetch failed:', e.message);
  }
}

test().catch(console.error);