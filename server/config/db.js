const mongoose = require('mongoose');

const connectDB = async () => {
  try {
    // Configurar strictQuery para evitar advertencias en versiones futuras
    mongoose.set('strictQuery', true);

    // Conectar a la base de datos (usamos MONGODB_URI que es la que ya existe en tu .env)
    const conn = await mongoose.connect(process.env.MONGODB_URI || process.env.MONGO_URI);

    console.log(`✅ MongoDB Conectado: ${conn.connection.host}`);
  } catch (error) {
    console.error(`❌ Error de conexión a MongoDB: ${error.message}`);
    console.log('⚠️ Continuando en modo local (JSON Files)...');
  }
};

module.exports = connectDB;
