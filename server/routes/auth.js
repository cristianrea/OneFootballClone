const express = require('express');
const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');
const fs = require('fs');
const path = require('path');
const { protect } = require('../middleware/auth');

const User = require('../models/User');

const router = express.Router();
const usersPath = path.join(__dirname, '../data/users.json');

const readUsers = () => {
    if (!fs.existsSync(usersPath)) return [];
    return JSON.parse(fs.readFileSync(usersPath, 'utf8'));
};
const writeUsers = (users) => fs.writeFileSync(usersPath, JSON.stringify(users, null, 2));

// Helper to find user (Mongo or JSON)
const findOneUser = async (query) => {
    if (process.env.MONGODB_URI) return await User.findOne(query);
    const users = readUsers();
    return users.find(u => u.email === query.email || u._id === query._id);
};

// Helper to save user (Mongo or JSON)
const saveUser = async (userData) => {
    if (process.env.MONGODB_URI) {
        const user = new User(userData);
        return await user.save();
    }
    const users = readUsers();
    users.push(userData);
    writeUsers(users);
    return userData;
};

// POST /api/auth/register
router.post('/register', async (req, res) => {
  try {
    const { name, email, password } = req.body;
    const existing = await findOneUser({ email });

    if (existing) {
      return res.status(400).json({ message: 'El email ya está registrado' });
    }

    if (process.env.MONGODB_URI) {
        const user = new User({ name, email, password });
        await user.save();
        const token = jwt.sign({ userId: user._id }, process.env.JWT_SECRET, { expiresIn: '30d' });
        return res.status(201).json({ token, user });
    } else {
        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(password, salt);
        const newUser = {
          _id: Date.now().toString(),
          name, email, 
          password: hashedPassword,
          favorites: [], 
          createdAt: new Date().toISOString()
        };
        await saveUser(newUser);
        const token = jwt.sign({ userId: newUser._id }, process.env.JWT_SECRET || 'secreto', { expiresIn: '30d' });
        const userResponse = { ...newUser };
        delete userResponse.password;
        res.status(201).json({ token, user: userResponse });
    }
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Error del servidor' });
  }
});

// POST /api/auth/login
router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    const user = await findOneUser({ email });

    if (!user) {
      return res.status(400).json({ message: 'Credenciales inválidas' });
    }

    const isMatch = await (process.env.MONGODB_URI ? user.comparePassword(password) : bcrypt.compare(password, user.password));
    if (!isMatch) {
      return res.status(400).json({ message: 'Credenciales inválidas' });
    }

    const token = jwt.sign({ userId: user._id }, process.env.JWT_SECRET || 'secreto', { expiresIn: '30d' });
    const userResponse = process.env.MONGODB_URI ? user.toJSON() : { ...user };
    if (!process.env.MONGODB_URI) delete userResponse.password;

    res.json({ token, user: userResponse });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Error del servidor' });
  }
});

// GET /api/auth/me
router.get('/me', protect, async (req, res) => {
  try {
    const user = await findOneUser({ _id: req.user?._id || req.userId });
    if (!user) return res.status(404).json({ message: 'Usuario no encontrado' });
    
    const userResponse = process.env.MONGODB_URI ? user.toJSON() : { ...user };
    if (!process.env.MONGODB_URI) delete userResponse.password;
    res.json(userResponse);
  } catch (error) {
    res.status(500).json({ message: 'Error del servidor' });
  }
});

module.exports = router;
