// const express = require('express');
// const cors = require('cors');
// const routes = require('./routes');

// function startAPI(resources, port) {
//   const app = express();
  
//   app.use(cors({ origin: '*' }));
//   app.use(express.json());
  
//   app.use((req, res, next) => {
//     req.resources = resources;
//     next();
//   });
  
//   app.use('/api', routes);
  
//   app.get('/health', (req, res) => {
//     res.json({ status: 'ok', timestamp: new Date() });
//   });
  
//   const server = app.listen(port, () => {
//     console.log(`   API server running on port ${port}`);
//   });
  
//   return server;
// }

// module.exports = { startAPI };




















// src/api/server.js
// Express API server with both blockchain and app data routes

const express = require('express');
const cors = require('cors');
const routes = require('./routes');

function startAPI(resources, port) {
  const app = express();
  
  // CORS configuration - allow frontend origins
  app.use(cors({ 
    origin: '*',
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization']
  }));
  
  app.use(express.json());
  
  // Inject resources (db, cache, prisma) into request
  app.use((req, res, next) => {
    req.resources = resources;
    next();
  });
  
  // Mount API routes
  app.use('/api', routes);
  
  // Health check endpoint
  app.get('/health', (req, res) => {
    res.json({ 
      status: 'ok', 
      timestamp: new Date(),
      services: {
        database: !!resources.db,
        prisma: !!resources.prisma,
        cache: !!resources.cache,
        rpcClient: !!resources.rpcClient
      }
    });
  });

  // Database status endpoint
  app.get('/status/db', async (req, res) => {
    try {
      const client = await resources.db.pool.connect();
      await client.query('SELECT 1');
      client.release();
      
      res.json({ 
        status: 'connected',
        pool: {
          total: resources.db.pool.totalCount,
          idle: resources.db.pool.idleCount,
          waiting: resources.db.pool.waitingCount
        }
      });
    } catch (error) {
      res.status(500).json({ 
        status: 'error', 
        error: error.message 
      });
    }
  });
  
  // 404 handler
  app.use((req, res) => {
    res.status(404).json({ 
      error: 'Not found',
      path: req.path 
    });
  });

  // Error handler
  app.use((err, req, res, next) => {
    console.error('API Error:', err);
    res.status(500).json({ 
      error: 'Internal server error',
      message: process.env.NODE_ENV === 'development' ? err.message : undefined
    });
  });
  
  const server = app.listen(port, () => {
    console.log(`   API server running on port ${port}`);
  });
  
  return server;
}

module.exports = { startAPI };