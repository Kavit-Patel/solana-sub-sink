// src/api/routes/telegram.js
// Telegram API routes - migrated from frontend

const express = require('express');
const crypto = require('crypto');
const router = express.Router();

// ============================================================================
// HELPER FUNCTIONS
// ============================================================================

const verifyTelegramAuth = (telegramData) => {
  const botToken = process.env.TELEGRAM_BOT_TOKEN;
  
  if (!botToken) {
    console.error('TELEGRAM_BOT_TOKEN is not set');
    return false;
  }

  const { hash, ...data } = telegramData;
  
  if (!hash) {
    return false;
  }

  const dataCheckArr = Object.keys(data)
    .sort()
    .map(key => `${key}=${data[key]}`);
  
  const dataCheckString = dataCheckArr.join('\n');
  
  const secretKey = crypto
    .createHash('sha256')
    .update(botToken)
    .digest();
  
  const hmac = crypto
    .createHmac('sha256', secretKey)
    .update(dataCheckString)
    .digest('hex');
  
  return hmac === hash;
};

const isAuthDateValid = (authDate, maxAge = 86400) => {
  const authTimestamp = parseInt(authDate, 10);
  const currentTimestamp = Math.floor(Date.now() / 1000);
  return (currentTimestamp - authTimestamp) < maxAge;
};

const checkGroupMembership = async (telegramUserId) => {
  try {
    const botToken = process.env.TELEGRAM_BOT_TOKEN;
    const groupId = process.env.TELEGRAM_GROUP_ID;
    
    if (!botToken || !groupId) {
      console.error('TELEGRAM_BOT_TOKEN or TELEGRAM_GROUP_ID not set');
      return { isMember: false, status: 'config_error' };
    }

    const response = await fetch(
      `https://api.telegram.org/bot${botToken}/getChatMember?chat_id=${groupId}&user_id=${telegramUserId}`
    );

    const result = await response.json();

    if (!result.ok) {
      if (result.error_code === 400) {
        return {
          isMember: false,
          status: 'not_found',
          error: 'User is not a member of the group'
        };
      }
      
      return {
        isMember: false,
        status: 'error',
        error: result.description || 'Failed to check membership'
      };
    }

    const memberStatus = result.result.status;
    const validStatuses = ['creator', 'administrator', 'member', 'restricted'];
    const isMember = validStatuses.includes(memberStatus);

    return {
      isMember,
      status: memberStatus
    };

  } catch (error) {
    console.error('Error checking group membership:', error);
    return {
      isMember: false,
      status: 'error',
      error: 'Failed to connect to Telegram API'
    };
  }
};

const getGroupLink = () => {
  return process.env.TELEGRAM_GROUP_LINK || 'https://t.me/groupname';
};

const serializeConnection = (connection) => {
  return {
    id: connection.id,
    wallet_address: connection.walletAddress,
    telegram_id: connection.telegramId.toString(),
    telegram_username: connection.telegramUsername,
    telegram_first_name: connection.telegramFirstName,
    telegram_photo_url: connection.telegramPhotoUrl,
    is_group_member: connection.isGroupMember,
    alerts_enabled: connection.alertsEnabled,
    connected_at: connection.connectedAt.toISOString()
  };
};

// ============================================================================
// ROUTES
// ============================================================================

// GET /api/telegram/status - Check telegram connection status
router.get('/status', async (req, res) => {
  try {
    const { prisma } = req.resources;
    const { wallet } = req.query;

    if (!wallet) {
      return res.status(400).json({ 
        success: false,
        error: 'Missing required parameter: wallet' 
      });
    }

    if (wallet.length < 32 || wallet.length > 44) {
      return res.status(400).json({ 
        success: false,
        error: 'Invalid wallet address format' 
      });
    }

    const connection = await prisma.telegramConnection.findUnique({
      where: { walletAddress: wallet }
    });

    if (!connection) {
      return res.status(200).json({
        success: true,
        isConnected: false,
        connection: null
      });
    }

    return res.status(200).json({
      success: true,
      isConnected: true,
      connection: serializeConnection(connection)
    });

  } catch (error) {
    console.error('Telegram status check error:', error);
    return res.status(500).json({ 
      success: false,
      error: 'Internal server error' 
    });
  }
});

// POST /api/telegram/verify - Verify and connect telegram
router.post('/verify', async (req, res) => {
  try {
    const { prisma } = req.resources;
    const { telegramData, walletAddress } = req.body;

    if (!telegramData || !walletAddress) {
      return res.status(400).json({ 
        success: false,
        error: 'Missing required fields: telegramData and walletAddress' 
      });
    }

    if (walletAddress.length < 32 || walletAddress.length > 44) {
      return res.status(400).json({ 
        success: false,
        error: 'Invalid wallet address format' 
      });
    }

    // Verify Telegram authentication
    const isValidAuth = verifyTelegramAuth(telegramData);
    if (!isValidAuth) {
      return res.status(401).json({ 
        success: false,
        error: 'Invalid Telegram authentication data' 
      });
    }

    // Check if auth is still valid (not expired)
    if (!isAuthDateValid(telegramData.auth_date)) {
      return res.status(401).json({ 
        success: false,
        error: 'Telegram authentication has expired. Please try again.' 
      });
    }

    // Check group membership
    const membershipResult = await checkGroupMembership(telegramData.id);
    
    if (!membershipResult.isMember) {
      return res.status(403).json({ 
        success: false,
        error: 'You must join our Telegram group first',
        groupLink: getGroupLink(),
        membershipStatus: membershipResult.status
      });
    }

    // Check if wallet is already connected
    const existingWalletConnection = await prisma.telegramConnection.findUnique({
      where: { walletAddress: walletAddress }
    });

    if (existingWalletConnection) {
      // If same telegram account, update the connection
      if (existingWalletConnection.telegramId === BigInt(telegramData.id)) {
        const updatedConnection = await prisma.telegramConnection.update({
          where: { walletAddress: walletAddress },
          data: {
            isGroupMember: true,
            telegramUsername: telegramData.username || null,
            telegramFirstName: telegramData.first_name || null,
            telegramPhotoUrl: telegramData.photo_url || null,
            authDate: new Date(telegramData.auth_date * 1000),
            updatedAt: new Date()
          }
        });

        return res.status(200).json({
          success: true,
          message: 'Telegram connection updated',
          connection: serializeConnection(updatedConnection)
        });
      } else {
        return res.status(409).json({
          success: false,
          error: 'This wallet is already connected to a different Telegram account'
        });
      }
    }

    // Check if telegram account is connected to another wallet
    const existingTelegramConnection = await prisma.telegramConnection.findFirst({
      where: { telegramId: BigInt(telegramData.id) }
    });

    if (existingTelegramConnection) {
      return res.status(409).json({
        success: false,
        error: `This Telegram account is already connected to a different wallet = ${existingTelegramConnection.walletAddress.substring(0,5)}...`
      });
    }

    // Create new connection
    const newConnection = await prisma.telegramConnection.create({
      data: {
        walletAddress: walletAddress,
        telegramId: BigInt(telegramData.id),
        telegramUsername: telegramData.username || null,
        telegramFirstName: telegramData.first_name || null,
        telegramPhotoUrl: telegramData.photo_url || null,
        isGroupMember: true,
        alertsEnabled: false,
        authDate: new Date(telegramData.auth_date * 1000)
      }
    });

    return res.status(201).json({
      success: true,
      message: 'Telegram connected successfully',
      connection: serializeConnection(newConnection)
    });

  } catch (error) {
    console.error('Telegram verification error:', error);
    return res.status(500).json({ 
      success: false,
      error: 'Internal server error' 
    });
  }
});

// POST /api/telegram/disconnect - Disconnect telegram
router.post('/disconnect', async (req, res) => {
  try {
    const { prisma } = req.resources;
    const { walletAddress } = req.body;

    if (!walletAddress) {
      return res.status(400).json({ 
        success: false,
        error: 'Missing required field: walletAddress' 
      });
    }

    await prisma.telegramConnection.delete({
      where: { walletAddress: walletAddress }
    });

    return res.status(200).json({
      success: true,
      message: 'Telegram disconnected successfully'
    });

  } catch (error) {
    console.error('Telegram disconnect error:', error);
    return res.status(500).json({ 
      success: false,
      error: 'Internal server error' 
    });
  }
});

// PUT /api/telegram/alerts - Update alerts setting
router.put('/alerts', async (req, res) => {
  try {
    const { prisma } = req.resources;
    const { walletAddress, alertsEnabled } = req.body;

    if (!walletAddress || alertsEnabled === undefined) {
      return res.status(400).json({ 
        success: false,
        error: 'Missing required fields: walletAddress, alertsEnabled' 
      });
    }

    const updatedConnection = await prisma.telegramConnection.update({
      where: { walletAddress: walletAddress },
      data: {
        alertsEnabled: alertsEnabled,
        updatedAt: new Date()
      }
    });

    return res.status(200).json({
      success: true,
      message: 'Alerts setting updated',
      connection: serializeConnection(updatedConnection)
    });

  } catch (error) {
    console.error('Telegram alerts update error:', error);
    return res.status(500).json({ 
      success: false,
      error: 'Internal server error' 
    });
  }
});

module.exports = router;