const { createSubstream, streamBlocks, createRequest } = require('@substreams/core');
const { createGrpcTransport } = require('@connectrpc/connect-node');
const { processEvent } = require('../services/event-processor');
const Decoder = require('../lib/decoder');
const fs = require('fs');
const path = require('path');

let decoder;
let resources;

async function startSink(sharedResources) {
  resources = sharedResources;
  decoder = new Decoder();
  
  try {
    await decoder.initialize();
    
    const spkgPath = path.resolve('./spkg/solana-substream-v0.1.0.spkg');
    const spkgBuffer = fs.readFileSync(spkgPath);
    const pkg = createSubstream(spkgBuffer);
    
    const endpoint = process.env.SUBSTREAMS_ENDPOINT;
    const token = process.env.SUBSTREAMS_API_TOKEN;
    const url = endpoint.replace('https://', '').replace(':443', '');
    
    const transport = createGrpcTransport({
      baseUrl: `https://${url}`,
      httpVersion: '2',
      interceptors: [
        (next) => async (req) => {
          req.header.set('authorization', token);
          return await next(req);
        }
      ],
      useBinaryFormat: true
    });
    
    const startBlock = parseInt(process.env.START_BLOCK || '408830200');
    streamFromBlock(pkg, transport, startBlock);
    
  } catch (error) {
    console.error(' Failed to start sink:', error);
    throw error;
  }
}

async function streamFromBlock(pkg, transport, startBlock) {
  let cursor = await resources.db.getCursor();
  
  const request = createRequest({
    substreamPackage: pkg,
    outputModule: 'db_out',
    startBlockNum: startBlock,
    stopBlockNum: undefined,
    startCursor: cursor,
    productionMode: true
  });
  
  const stream = streamBlocks(transport, request, {});
  
  let lastLogTime = Date.now();
  let blocksProcessed = 0;
  let blocksWithData = 0;
  
  for await (const response of stream) {
    if (response.message?.case === 'blockScopedData' && response.message.value) {
      const block = response.message.value;
      
      if (block.output?.mapOutput?.value) {
        const decoded = decoder.decode(block.output.mapOutput.value);
        if (decoded.tableChanges && decoded.tableChanges.length > 0) {
          await processBlockData(block);
          blocksWithData++;
        }
      }
      
      blocksProcessed++;
      if (block.cursor && (blocksProcessed % 100 === 0 || blocksWithData > 0)) {
        await resources.db.saveCursor(
          block.cursor,
          block.clock?.number || 0,
          block.clock?.id || ''
        );
      }
      
      const now = Date.now();
      if (now - lastLogTime > 5000) {
        const rate = blocksProcessed / ((now - lastLogTime) / 1000);
        console.log(` Progress: Block ${block.clock?.number}, Rate: ${rate.toFixed(1)} blocks/sec, Events: ${blocksWithData}`);
        lastLogTime = now;
        blocksProcessed = 0;
        blocksWithData = 0;
      }
    }
  }
}

async function processBlockData(block) {
  const startTime = Date.now();
  const decoded = decoder.decode(block.output.mapOutput.value);
  // console.log("Whole Block : ", block)
  console.log(`[BLOCK DATA] Block number: ${block.clock?.number}, Block ID: ${block.clock?.id}, Has timestamp: ${!!block.clock?.timestamp}`);
  
  if (!decoded.tableChanges) return;
  
  if (decoded.tableChanges.length > 0) {
    console.log(`\n Processing block ${block.clock?.number} with ${decoded.tableChanges.length} changes`);
  }
  
  const connectStart = Date.now();
  const client = await resources.db.pool.connect();
  console.log(`   [DB] Connection acquired in ${Date.now() - connectStart}ms`);
  
  try {
    await client.query('BEGIN');
    
    for (const change of decoded.tableChanges) {
      const processedChange = decoder.processChanges({ tableChanges: [change] })[0];
      if (decoded.tableChanges.length > 0) {
        console.log(`   Processing ${processedChange.table}...`);
      }
      await processEvent(processedChange, client, resources, null, block.clock?.number, block.clock?.id);
    }
    
    await client.query('COMMIT');
    
    const timeTaken = Date.now() - startTime;
    if (timeTaken > 100 || decoded.tableChanges.length > 0) {
      console.log(` Block ${block.clock?.number} processed in ${timeTaken}ms`);
    }
    
  } catch (error) {
    await client.query('ROLLBACK');
    console.error(' Failed to process block:', error.message);
    console.error('   SQL Error:', error);
    throw error;
  } finally {
    client.release();
  }
}

module.exports = { startSink };