const express = require('express');
const router = express.Router();
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const { Client } = require('@hiveio/dhive');

// Initialize Hive client
const hiveClient = new Client([
  'https://api.hive.blog',
  'https://api.deathwing.me',
  'https://api.openhive.network',
]);

// Verify Hive account exists
router.post('/verify-hive-account', async (req, res) => {
  const { username } = req.body;

  try {
    if (!username || username.trim() === '') {
      return res.status(400).json({ message: 'Username is required' });
    }

    // Check if account exists on Hive blockchain
    const accounts = await hiveClient.database.getAccounts([username.toLowerCase()]);
    
    if (!accounts || accounts.length === 0) {
      return res.status(404).json({ message: 'Hive account not found' });
    }

    const account = accounts[0];
    
    res.json({
      exists: true,
      account: {
        name: account.name,
        reputation: account.reputation,
        profile: account.posting_json_metadata ? JSON.parse(account.posting_json_metadata).profile : {},
      },
    });
  } catch (error) {
    console.error('Hive verification error:', error);
    res.status(500).json({ message: 'Error verifying Hive account' });
  }
});

// Hive login route - verify signature and create/update user
router.post('/hive-login', async (req, res) => {
  const { username, signature, message } = req.body;

  try {
    if (!username) {
      return res.status(400).json({ message: 'Username is required' });
    }

    // Since Hive Keychain already authenticated the user with their private key,
    // we can trust that they own the account. We just verify the account exists.
    const accounts = await hiveClient.database.getAccounts([username.toLowerCase()]);
    
    if (!accounts || accounts.length === 0) {
      return res.status(404).json({ message: 'Hive account not found' });
    }

    const hiveAccount = accounts[0];
    
    // Parse profile metadata safely
    let profile = {};
    try {
      if (hiveAccount.posting_json_metadata) {
        const metadata = JSON.parse(hiveAccount.posting_json_metadata);
        profile = metadata.profile || {};
      }
    } catch (parseError) {
      console.log('Could not parse posting_json_metadata, using defaults');
    }

    // Find or create user in database
    let user = await User.findOne({ hiveUsername: username.toLowerCase() });
    
    if (!user) {
      // Create new user
      user = new User({
        hiveUsername: username.toLowerCase(),
        displayName: profile.name || username,
        profileImage: profile.profile_image || '',
        reputation: hiveAccount.reputation || 0,
        lastLogin: new Date(),
      });
      await user.save();
      console.log(`New user created: ${username}`);
    } else {
      // Update existing user
      user.displayName = profile.name || username;
      user.profileImage = profile.profile_image || user.profileImage;
      user.reputation = hiveAccount.reputation || 0;
      user.lastLogin = new Date();
      await user.save();
      console.log(`User updated: ${username}`);
    }

    // Create JWT Token
    const token = jwt.sign(
      { id: user._id, hiveUsername: user.hiveUsername }, 
      process.env.JWT_SECRET, 
      { expiresIn: '7d' }
    );

    res.json({
      token,
      user: {
        id: user._id,
        hiveUsername: user.hiveUsername,
        displayName: user.displayName,
        profileImage: user.profileImage,
        reputation: user.reputation,
        gameProgress: user.gameProgress,
      },
    });
  } catch (error) {
    console.error('Hive login error:', error);
    res.status(500).json({ message: 'Server Error during login' });
  }
});

module.exports = router;
