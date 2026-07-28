const mongoose = require('mongoose');

const gameSessionSchema = new mongoose.Schema({
  quizTitle: { type: String, required: true },
  playedAt: { type: Date, default: Date.now },
  leaderboard: [{
    nickname: String,
    score: Number
  }]
});

module.exports = mongoose.model('GameSession', gameSessionSchema);
