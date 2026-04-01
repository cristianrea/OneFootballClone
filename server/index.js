const express = require('express');
const cors = require('cors');
require('dotenv').config();
const fs = require('fs');
const path = require('path');

const helmet = require('helmet');
const mongoSanitize = require('express-mongo-sanitize');
const hpp = require('hpp');
const mongoose = require('mongoose');

// Ensure data directory exists
const dataDir = path.join(__dirname, 'data');
if (!fs.existsSync(dataDir)) {
  fs.mkdirSync(dataDir);
}

const authRoutes = require('./routes/auth');
const itemRoutes = require('./routes/items');
const sportsRoutes = require('./routes/sports');

const app = express();
const PORT = process.env.PORT || 5000;

// Security Middlewares
app.use(helmet()); 
app.use(express.json()); 
// Middleware para compatibilidad de express-mongo-sanitize con Express 5
app.use((req, res, next) => {
  if (req.query) {
    Object.defineProperty(req, 'query', {
      value: { ...req.query },
      writable: true,
      configurable: true,
      enumerable: true,
    });
  }
  if (req.body) {
    Object.defineProperty(req, 'body', {
      value: { ...req.body },
      writable: true,
      configurable: true,
      enumerable: true,
    });
  }
  if (req.params) {
    Object.defineProperty(req, 'params', {
      value: { ...req.params },
      writable: true,
      configurable: true,
      enumerable: true,
    });
  }
  next();
});

app.use(mongoSanitize()); 
// app.use(hpp()); 

// Configuración de CORS
const corsOptions = {
  origin: [process.env.APP_URL || 'http://localhost:3000', 'http://localhost:8081'],
  methods: ['GET', 'POST', 'PUT', 'DELETE'],
  credentials: true,
  optionsSuccessStatus: 200,
};
app.use(cors(corsOptions));

const connectDB = require('./config/db');

// Database connection
connectDB();

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/items', itemRoutes);
app.use('/api/sports', sportsRoutes);

// Health check
app.get('/api/health', (req, res) => {
  res.json({ 
    status: 'ok', 
    database: process.env.MONGODB_URI ? 'MongoDB (Atlas)' : 'JSON Local',
    message: 'Servidor funcionando correctamente 🚀' 
  });
});

// Middleware Global de Errores
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(err.status || 500).json({
    success: false,
    message: err.message || 'Error interno del servidor',
    error: process.env.NODE_ENV === 'development' ? err : {},
  });
});

app.listen(PORT, () => {
  console.log(`🚀 Servidor corriendo en puerto ${PORT}`);
});
