const Quiz = require('../models/Quiz');
const GameSession = require('../models/GameSession');
const he = require('he');

const rooms = {};

function registerGameHandlers(io, socket) {
  // Host creates a room
  socket.on('create-room', ({ quizId, isApiGame, apiCategory } = {}) => {
    const roomCode = Math.random().toString(36).substring(2, 8).toUpperCase();
    rooms[roomCode] = {
      hostSocketId: socket.id,
      quizId: quizId || null,
      isApiGame: isApiGame || false,
      apiCategory: apiCategory || '',
      quiz: null,
      players: [],
      currentQuestionIndex: 0,
      status: 'waiting',
      questionStartTime: 0
    };
    socket.join(roomCode);
    socket.emit('room-created', roomCode);
  });

  // Player joins a room
  socket.on('join-room', ({ roomCode, nickname }, callback) => {
    const room = rooms[roomCode];
    if (!room) {
      if (typeof callback === 'function') callback({ error: "Room not found." });
      return;
    }
    if (room.status !== 'waiting') {
      if (typeof callback === 'function') callback({ error: "Game already in progress." });
      return;
    }
    
    const nameTaken = room.players.find(p => p.nickname === nickname);
    if (nameTaken) {
      if (typeof callback === 'function') callback({ error: "Nickname is already taken." });
      return;
    }

    room.players.push({ socketId: socket.id, nickname, score: 0, streak: 0, answeredCurrent: false });
    socket.join(roomCode);
    io.to(roomCode).emit('player-joined', room.players);
    if (typeof callback === 'function') callback({ success: true, roomCode });
  });

  // Host starts the game
  socket.on('start-game', async (roomCode) => {
    const room = rooms[roomCode];
    if (!room || room.hostSocketId !== socket.id) return;

    if (room.isApiGame) {
      try {
        // Fetch 10 multiple choice questions from selected category (or completely random if empty)
        let apiUrl = 'https://opentdb.com/api.php?amount=10&type=multiple';
        if (room.apiCategory) {
          apiUrl += `&category=${room.apiCategory}`;
        }
        
        const response = await fetch(apiUrl);
        const apiData = await response.json();

        if (apiData.response_code !== 0) {
          throw new Error('Failed to fetch from OpenTDB');
        }

        const mappedQuestions = apiData.results.map(apiItem => {
          // Decode HTML entities in options and question text
          const correctAnswer = he.decode(apiItem.correct_answer);
          const incorrectAnswers = apiItem.incorrect_answers.map(ans => he.decode(ans));
          
          const allOptions = [...incorrectAnswers, correctAnswer];
          const shuffledOptions = allOptions.sort(() => Math.random() - 0.5);
          const correctIndex = shuffledOptions.indexOf(correctAnswer);

          return {
            questionText: he.decode(apiItem.question),
            options: shuffledOptions,
            correctOptionIndex: correctIndex,
            timeLimit: 15
          };
        });

        room.quiz = {
          title: "Random General Knowledge Trivia",
          questions: mappedQuestions
        };
      } catch (err) {
        socket.emit('error', 'Failed to load random questions. Please try again.');
        return;
      }
    } else {
      // Load the quiz selected by the host
      const quiz = room.quizId
        ? await Quiz.findById(room.quizId)
        : await Quiz.findOne().sort({ createdAt: -1 });
      if (!quiz) {
        socket.emit('error', 'Quiz not found. Please create one first!');
        return;
      }
      room.quiz = quiz;
    }

    room.status = 'in-progress';
    room.currentQuestionIndex = 0;

    io.to(roomCode).emit('game-started');
    sendQuestion(io, roomCode, room);
  });

  // Player submits an answer
  socket.on('submit-answer', ({ roomCode, questionIndex, selectedOption }) => {
    const room = rooms[roomCode];
    if (!room || room.status !== 'in-progress') return;
    
    const player = room.players.find(p => p.socketId === socket.id);
    if (!player || player.answeredCurrent) return;

    const question = room.quiz.questions[room.currentQuestionIndex];
    if (questionIndex !== room.currentQuestionIndex) return; // stale answer

    player.answeredCurrent = true;
    
    const isCorrect = selectedOption === question.correctOptionIndex;
    let pointsEarned = 0;
    let streakBonusApplied = false;

    if (isCorrect) {
      player.streak += 1;
      const timeTaken = (Date.now() - room.questionStartTime) / 1000;
      let basePoints = Math.max(100, Math.floor(1000 - (timeTaken * 50)));
      
      if (player.streak >= 3) {
        basePoints = Math.floor(basePoints * 1.5);
        streakBonusApplied = true;
      }
      
      pointsEarned = basePoints;
      player.score += pointsEarned;
    } else {
      player.streak = 0;
    }

    socket.emit('answer-result', { isCorrect, pointsEarned, currentStreak: player.streak, streakBonusApplied });

    // Check if all players have answered
    const allAnswered = room.players.every(p => p.answeredCurrent);
    if (allAnswered) {
      endQuestion(io, roomCode, room);
    }
  });

  // Host moves to next question
  socket.on('next-question', async (roomCode) => {
    const room = rooms[roomCode];
    if (!room || room.hostSocketId !== socket.id) return;

    room.currentQuestionIndex++;
    
    if (room.currentQuestionIndex >= room.quiz.questions.length) {
      room.status = 'finished';
      const finalLeaderboard = getSortedLeaderboard(room);
      
      try {
        await GameSession.create({
          quizTitle: room.quiz.title,
          leaderboard: finalLeaderboard.map(p => ({ nickname: p.nickname, score: p.score }))
        });
      } catch (err) {
        console.error("Failed to save game session:", err);
      }

      io.to(roomCode).emit('game-over', finalLeaderboard);
    } else {
      sendQuestion(io, roomCode, room);
    }
  });

  socket.on('disconnect', () => {
    for (const roomCode in rooms) {
      const room = rooms[roomCode];
      
      if (room.hostSocketId === socket.id) {
        room.status = 'host-disconnected';
        io.to(roomCode).emit('host-disconnected');
        delete rooms[roomCode];
        console.log(`Host disconnected. Room ${roomCode} destroyed.`);
      } else {
        const playerIndex = room.players.findIndex(p => p.socketId === socket.id);
        if (playerIndex !== -1) {
          const nickname = room.players[playerIndex].nickname;
          room.players.splice(playerIndex, 1);
          console.log(`Player ${nickname} disconnected from room ${roomCode}`);
          
          io.to(roomCode).emit('player-joined', room.players);
          
          if (room.status === 'in-progress') {
             const allAnswered = room.players.length > 0 && room.players.every(p => p.answeredCurrent);
             if (allAnswered) {
                endQuestion(io, roomCode, room);
             }
          }
        }
      }
    }
  });
}

function sendQuestion(io, roomCode, room) {
  room.status = 'in-progress';
  room.players.forEach(p => p.answeredCurrent = false);
  room.questionStartTime = Date.now();

  const q = room.quiz.questions[room.currentQuestionIndex];
  
  // NEVER send correctOptionIndex to the client
  const safeQuestion = {
    questionText: q.questionText,
    options: q.options,
    timeLimit: q.timeLimit,
    questionIndex: room.currentQuestionIndex
  };

  io.to(roomCode).emit('new-question', safeQuestion);

  // We could implement a server-side timer to auto-show leaderboard if time runs out,
  // but for simplicity, we will let the client trigger a "time-up" event, 
  // or just rely on the host clicking next if they see everyone is stuck.
  // We'll implement a simple server timeout to force question end when time is up.
  setTimeout(() => {
    // If we are still on the exact same question and in progress, force end
    const currentRoom = rooms[roomCode];
    if (currentRoom && currentRoom.status === 'in-progress' && currentRoom.currentQuestionIndex === safeQuestion.questionIndex) {
       endQuestion(io, roomCode, currentRoom);
    }
  }, (q.timeLimit + 1) * 1000); // add 1 second grace period
}

function endQuestion(io, roomCode, room) {
  room.status = 'question-ended';
  io.to(roomCode).emit('question-ended');
}

function getSortedLeaderboard(room) {
  return [...room.players].sort((a, b) => b.score - a.score).map(p => ({
    nickname: p.nickname,
    score: p.score,
    streak: p.streak
  }));
}

module.exports = { registerGameHandlers, rooms };
