// src/api/routes/favorite.js
// Favorites API routes - migrated from frontend

const express = require('express');
const router = express.Router();

// GET /api/favorite - Get favorites (with optional filters)
router.get('/', async (req, res) => {
  try {
    const { prisma } = req.resources;
    const { token_address, wallet_address, chain_id } = req.query;

    const where = {};
    if (token_address) where.tokenAddress = token_address.toLowerCase();
    if (wallet_address) where.walletAddress = wallet_address.toLowerCase();
    if (chain_id) where.chainId = Number(chain_id);

    const favorites = await prisma.favorites.findMany({
      where,
    });

    // Map to snake_case for frontend compatibility
    const mappedFavorites = favorites.map(f => ({
      id: f.id,
      chain_id: f.chainId,
      token_address: f.tokenAddress,
      wallet_address: f.walletAddress,
      is_favorite: f.isFavorite,
      created_at: f.createdAt,
      updated_at: f.updatedAt,
    }));

    return res.status(200).json(mappedFavorites);
  } catch (error) {
    console.error('Error fetching favorites:', error);
    return res.status(500).json({ error: error.message });
  }
});

// PUT /api/favorite - Upsert favorite
router.put('/', async (req, res) => {
  try {
    const { prisma } = req.resources;
    const { token_address, wallet_address, chain_id, is_favorite } = req.body;

    if (!token_address || !wallet_address || chain_id === undefined) {
      return res.status(400).json({ 
        error: 'Missing required fields: token_address, wallet_address, chain_id' 
      });
    }

    await prisma.favorites.upsert({
      where: {
        chainId_tokenAddress_walletAddress: {
          walletAddress: wallet_address.toLowerCase(),
          tokenAddress: token_address.toLowerCase(),
          chainId: Number(chain_id),
        },
      },
      update: {
        isFavorite: is_favorite,
        updatedAt: new Date(),
      },
      create: {
        chainId: Number(chain_id),
        tokenAddress: token_address.toLowerCase(),
        walletAddress: wallet_address.toLowerCase(),
        isFavorite: is_favorite,
      },
    });

    return res.status(200).json({ message: 'success' });
  } catch (error) {
    console.error('Error upserting favorite:', error);
    return res.status(500).json({ error: error.message });
  }
});

// DELETE /api/favorite - Delete favorite
router.delete('/', async (req, res) => {
  try {
    const { prisma } = req.resources;
    const { token_address, wallet_address, chain_id } = req.body;

    if (!token_address || !wallet_address || chain_id === undefined) {
      return res.status(400).json({ 
        error: 'Missing required fields: token_address, wallet_address, chain_id' 
      });
    }

    await prisma.favorites.delete({
      where: {
        chainId_tokenAddress_walletAddress: {
          walletAddress: wallet_address.toLowerCase(),
          tokenAddress: token_address.toLowerCase(),
          chainId: Number(chain_id),
        },
      },
    });

    return res.status(200).json({ message: 'deleted' });
  } catch (error) {
    console.error('Error deleting favorite:', error);
    return res.status(500).json({ error: error.message });
  }
});

module.exports = router;