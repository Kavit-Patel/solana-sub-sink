// src/api/routes/config.js
// Launchpad configuration API routes

const express = require('express');
const router = express.Router();

// GET /api/config - Get all launchpad configs
router.get('/', async (req, res) => {
  try {
    const { prisma } = req.resources;
    const { chain_id } = req.query;

    const where = {};
    if (chain_id) where.chainId = Number(chain_id);

    const configs = await prisma.launchpadConfig.findMany({
      where,
    });

    // Map to snake_case for frontend compatibility
    const mappedConfigs = configs.map(c => ({
      id: c.id,
      chain_id: c.chainId,
      fee: c.fee,
      trading_fee: c.tradingFee,
      require_raise_usd: c.requireRaiseUsd,
    }));

    return res.status(200).json(mappedConfigs);
  } catch (error) {
    console.error('Error fetching configs:', error);
    return res.status(500).json({ error: error.message });
  }
});

// GET /api/config/:chainId - Get config for specific chain
router.get('/:chainId', async (req, res) => {
  try {
    const { prisma } = req.resources;
    const { chainId } = req.params;

    const config = await prisma.launchpadConfig.findUnique({
      where: { chainId: Number(chainId) },
    });

    if (!config) {
      return res.status(404).json({ error: 'Config not found for this chain' });
    }

    return res.status(200).json({
      id: config.id,
      chain_id: config.chainId,
      fee: config.fee,
      trading_fee: config.tradingFee,
      require_raise_usd: config.requireRaiseUsd,
    });
  } catch (error) {
    console.error('Error fetching config:', error);
    return res.status(500).json({ error: error.message });
  }
});

// PUT /api/config - Upsert config
router.put('/', async (req, res) => {
  try {
    const { prisma } = req.resources;
    const { chain_id, fee, trading_fee, require_raise_usd } = req.body;

    if (chain_id === undefined) {
      return res.status(400).json({ error: 'Missing required field: chain_id' });
    }

    const data = {};
    if (fee !== undefined) data.fee = fee;
    if (trading_fee !== undefined) data.tradingFee = trading_fee;
    if (require_raise_usd !== undefined) data.requireRaiseUsd = require_raise_usd;

    await prisma.launchpadConfig.upsert({
      where: { chainId: Number(chain_id) },
      update: data,
      create: {
        chainId: Number(chain_id),
        fee: fee || 1000,
        tradingFee: trading_fee || 100,
        requireRaiseUsd: require_raise_usd || 100000,
      },
    });

    return res.status(200).json({ message: 'success' });
  } catch (error) {
    console.error('Error upserting config:', error);
    return res.status(500).json({ error: error.message });
  }
});

module.exports = router;