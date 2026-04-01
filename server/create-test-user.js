const bcrypt = require('bcryptjs');
const fs = require('fs');
const path = require('path');

const usersPath = path.join(__dirname, 'data/users.json');

async function createTestUser() {
  const salt = await bcrypt.genSalt(10);
  const hashedPassword = await bcrypt.hash('admin123', salt);

  const newUser = {
    _id: "testuser123",
    name: "Admin User",
    email: "admin@scoreapp.com",
    password: hashedPassword,
    avatar: "",
    createdAt: new Date().toISOString()
  };

  fs.writeFileSync(usersPath, JSON.stringify([newUser], null, 2));
  console.log('✅ Usuario de prueba creado!');
  console.log('📧 Email: admin@scoreapp.com');
  console.log('🔑 Password: admin123');
}

createTestUser();
