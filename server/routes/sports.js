const express = require('express');
const router = express.Router();
const fs = require('fs');
const path = require('path');
const { protect } = require('../middleware/auth');
const User = require('../models/User');

const matchesPath = path.join(__dirname, '../data/matches.json');
const usersPath = path.join(__dirname, '../data/users.json');

let matchesCache = [];
let lastMTime = 0;

router.get('/matches', (req, res) => {
  try {
    const stats = fs.statSync(matchesPath);
    if (stats.mtimeMs > lastMTime) {
      const data = fs.readFileSync(matchesPath, 'utf8');
      matchesCache = JSON.parse(data);
      lastMTime = stats.mtimeMs;
    }
    res.json(matchesCache);
  } catch (error) {
    res.status(500).json({ message: 'Error al cargar los partidos' });
  }
});

// POST /api/sports/favorites - Toggle match as favorite
router.post('/favorites', protect, async (req, res) => {
  try {
    const { matchId } = req.body;
    if (!matchId) return res.status(400).json({ message: 'matchId es necesario' });

    if (process.env.MONGODB_URI) {
      const user = await User.findById(req.user?._id || req.userId);
      if (!user) return res.status(404).json({ message: 'Usuario no encontrado' });

      const index = user.favorites.indexOf(matchId);
      if (index > -1) {
        user.favorites.splice(index, 1);
      } else {
        user.favorites.push(matchId);
      }
      await user.save();
      res.json({ favorites: user.favorites });
    } else {
      const users = JSON.parse(fs.readFileSync(usersPath, 'utf8'));
      let user = users.find(u => u._id === req.user?._id || req.userId);
      
      if (!user && req.user?._id || req.userId === 'guest') {
        user = { _id: 'guest', name: 'Invitado', favorites: [], favoriteLeagues: [] };
        users.push(user);
      }
      
      if (!user) return res.status(404).json({ message: 'Usuario no encontrado' });

      if (!user.favorites) user.favorites = [];
      const index = user.favorites.indexOf(matchId);
      if (index > -1) {
        user.favorites.splice(index, 1);
      } else {
        user.favorites.push(matchId);
      }
      fs.writeFileSync(usersPath, JSON.stringify(users, null, 2));
      res.json({ favorites: user.favorites });
    }
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Error al guardar favorito' });
  }
});

// POST /api/sports/favorite-leagues - Toggle league as favorite
router.post('/favorite-leagues', protect, async (req, res) => {
  try {
    const { leagueId } = req.body;
    if (!leagueId) return res.status(400).json({ message: 'leagueId es necesario' });

    if (process.env.MONGODB_URI) {
      const user = await User.findById(req.user?._id || req.userId);
      if (!user) return res.status(404).json({ message: 'Usuario no encontrado' });

      if (!user.favoriteLeagues) user.favoriteLeagues = [];
      const index = user.favoriteLeagues.indexOf(leagueId);
      if (index > -1) {
        user.favoriteLeagues.splice(index, 1);
      } else {
        user.favoriteLeagues.push(leagueId);
      }
      await user.save();
      res.json({ favoriteLeagues: user.favoriteLeagues });
    } else {
      const users = JSON.parse(fs.readFileSync(usersPath, 'utf8'));
      let user = users.find(u => u._id === req.user?._id || req.userId);
      
      if (!user && req.user?._id || req.userId === 'guest') {
        user = { _id: 'guest', name: 'Invitado', favorites: [], favoriteLeagues: [] };
        users.push(user);
      }
      
      if (!user) return res.status(404).json({ message: 'Usuario no encontrado' });

      if (!user.favoriteLeagues) user.favoriteLeagues = [];
      const index = user.favoriteLeagues.indexOf(leagueId);
      if (index > -1) {
        user.favoriteLeagues.splice(index, 1);
      } else {
        user.favoriteLeagues.push(leagueId);
      }
      fs.writeFileSync(usersPath, JSON.stringify(users, null, 2));
      res.json({ favoriteLeagues: user.favoriteLeagues });
    }
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Error al guardar liga favorita' });
  }
});

// POST /api/sports/favorite-teams - Toggle team as favorite
router.post('/favorite-teams', protect, async (req, res) => {
  try {
    const { teamName } = req.body;
    if (!teamName) return res.status(400).json({ message: 'teamName es necesario' });

    if (process.env.MONGODB_URI) {
      const user = await User.findById(req.user?._id || req.userId);
      if (!user) return res.status(404).json({ message: 'Usuario no encontrado' });

      if (!user.favoriteTeams) user.favoriteTeams = [];
      const index = user.favoriteTeams.indexOf(teamName);
      if (index > -1) {
        user.favoriteTeams.splice(index, 1);
      } else {
        user.favoriteTeams.push(teamName);
      }
      await user.save();
      res.json({ favoriteTeams: user.favoriteTeams });
    } else {
      const users = JSON.parse(fs.readFileSync(usersPath, 'utf8'));
      let user = users.find(u => u._id === req.user?._id || req.userId);
      if (!user && req.user?._id || req.userId === 'guest') {
        user = { _id: 'guest', name: 'Invitado', favorites: [], favoriteLeagues: [], favoriteTeams: [] };
        users.push(user);
      }
      if (!user) return res.status(404).json({ message: 'Usuario no encontrado' });

      if (!user.favoriteTeams) user.favoriteTeams = [];
      const index = user.favoriteTeams.indexOf(teamName);
      if (index > -1) {
        user.favoriteTeams.splice(index, 1);
      } else {
        user.favoriteTeams.push(teamName);
      }
      fs.writeFileSync(usersPath, JSON.stringify(users, null, 2));
      res.json({ favoriteTeams: user.favoriteTeams });
    }
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Error al guardar equipo favorito' });
  }
});

// Get match by ID
router.get('/matches/:id', (req, res) => {
  try {
    const data = fs.readFileSync(matchesPath, 'utf8');
    const matches = JSON.parse(data);
    const match = matches.find(m => m.id === req.params.id);
    
    if (!match) {
      return res.status(404).json({ message: 'Partido no encontrado' });
    }
    
    res.json(match);
  } catch (error) {
    res.status(500).json({ message: 'Error al cargar el detalle del partido' });
  }
});

router.get('/news', (req, res) => {
  try {
    const newsPath = path.join(__dirname, '../data/news.json');
    if (!fs.existsSync(newsPath)) return res.json([]);
    const data = fs.readFileSync(newsPath, 'utf8');
    res.json(JSON.parse(data));
  } catch (error) {
    res.status(500).json({ message: 'Error al cargar noticias' });
  }
});

module.exports = router;
