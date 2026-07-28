const express = require('express');
const router = express.Router();
const Quiz = require('../models/Quiz');

// POST /api/quizzes -> create a quiz
router.post('/', async (req, res) => {
  try {
    const newQuiz = new Quiz(req.body);
    const savedQuiz = await newQuiz.save();
    res.status(201).json(savedQuiz);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// GET /api/quizzes -> list all quizzes
router.get('/', async (req, res) => {
  try {
    const quizzes = await Quiz.find({}, 'title createdAt'); // Return basic info
    res.json(quizzes);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET /api/quizzes/:id -> get one quiz
router.get('/:id', async (req, res) => {
  try {
    const quiz = await Quiz.findById(req.params.id);
    if (!quiz) {
      return res.status(404).json({ error: 'Quiz not found' });
    }
    res.json(quiz);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
