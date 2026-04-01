const mongoose = require('mongoose');

const teamSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'El nombre del equipo es obligatorio'],
    trim: true,
  },
  logo: {
    type: String,
    default: 'https://via.placeholder.com/150',
  },
  sport: {
    type: String,
    required: true,
    enum: ['soccer', 'ufc', 'basketball'],
    default: 'soccer',
  },
  league: {
    type: String,
    required: [true, 'La liga es obligatoria'],
  },
  country: {
    type: String,
  },
}, {
  timestamps: true,
});

module.exports = mongoose.model('Team', teamSchema);
