const mongoose = require('mongoose');

// Esquema base de Player
const playerSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'El nombre del jugador es obligatorio'],
  },
  photo: {
    type: String,
    default: 'https://via.placeholder.com/150',
  },
  team: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Team',
    required: [true, 'El jugador debe pertenecer a un equipo'],
  },
  sport: {
    type: String,
    required: true,
    enum: ['soccer', 'ufc'],
  },
  // Estadísticas básicas comunes
  age: Number,
  nationality: String,
}, {
  timestamps: true,
  discriminatorKey: 'sportStatsType', // Clave para los discriminadores
});

const Player = mongoose.model('Player', playerSchema);

// Discriminador para Futbol (Soccer)
const SoccerPlayer = Player.discriminator('soccer', new mongoose.Schema({
  goals: { type: Number, default: 0 },
  assists: { type: Number, default: 0 },
  yellowCards: { type: Number, default: 0 },
  redCards: { type: Number, default: 0 },
}));

// Discriminador para UFC
const UFCPlayer = Player.discriminator('ufc', new mongoose.Schema({
  kos: { type: Number, default: 0 },
  submissions: { type: Number, default: 0 },
  wins: { type: Number, default: 0 },
  losses: { type: Number, default: 0 },
  weightClass: { type: String },
}));

module.exports = Player;
