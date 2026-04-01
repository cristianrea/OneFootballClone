const mongoose = require('mongoose');

const matchSchema = new mongoose.Schema({
  homeTeam: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Team',
    required: [true, 'El equipo local es obligatorio'],
  },
  awayTeam: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Team',
    required: [true, 'El equipo visitante es obligatorio'],
  },
  date: {
    type: Date,
    required: [true, 'La fecha del partido es obligatoria'],
    default: Date.now,
  },
  status: {
    type: String,
    enum: ['upcoming', 'live', 'finished', 'cancelled'],
    default: 'upcoming',
  },
  score: {
    home: { type: Number, default: 0 },
    away: { type: Number, default: 0 },
  },
  league: {
    type: String,
    required: true,
  },
  sport: {
    type: String,
    required: true,
    enum: ['soccer', 'ufc', 'basketball'],
    default: 'soccer',
  },
}, {
  timestamps: true,
});

module.exports = mongoose.model('Match', matchSchema);
