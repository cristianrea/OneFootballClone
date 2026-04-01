const mongoose = require('mongoose');
const User = require('./models/User');

const MONGODB_URI = 'mongodb://localhost:27017/score_app';

async function seedUser() {
  try {
    await mongoose.connect(MONGODB_URI);
    console.log('✅ Conectado a MongoDB');

    // Verificar si ya existe
    const existing = await User.findOne({ email: 'prueba@scoreapp.com' });
    if (existing) {
      console.log('⚠️  El usuario de prueba ya existe.');
      console.log('📧  Email:      prueba@scoreapp.com');
      console.log('🔑  Contraseña: Score123!');
      process.exit(0);
    }

    // Crear usuario
    const user = new User({
      name: 'Usuario Prueba',
      email: 'prueba@scoreapp.com',
      password: 'Score123!',
    });

    await user.save();

    console.log('✅ Usuario de prueba creado exitosamente!');
    console.log('──────────────────────────────────');
    console.log('📧  Email:      prueba@scoreapp.com');
    console.log('🔑  Contraseña: Score123!');
    console.log('──────────────────────────────────');

  } catch (error) {
    console.error('❌ Error:', error.message);
  } finally {
    await mongoose.disconnect();
    process.exit(0);
  }
}

seedUser();
