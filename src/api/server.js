const express = require('express');
const cors = require('cors');
const routes = require('./routes');

function startAPI(resources, port) {
  const app = express();
  
  app.use(cors({ origin: '*' }));
  app.use(express.json());
  
  app.use((req, res, next) => {
    req.resources = resources;
    next();
  });
  
  app.use('/api', routes);
  
  app.get('/health', (req, res) => {
    res.json({ status: 'ok', timestamp: new Date() });
  });
  
  const server = app.listen(port, () => {
    console.log(`   API server running on port ${port}`);
  });
  
  return server;
}

module.exports = { startAPI };