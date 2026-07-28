const express = require('express');
const router = express.Router();
const GameSession = require('../models/GameSession');

// GET /api/history -> fetch past games
router.get('/', async (req, res) => {
  try {
    const history = await GameSession.find().sort({ playedAt: -1 }).limit(20);
    res.json(history);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
