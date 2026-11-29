const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '.env') });
const mongoose = require('mongoose');
const conectarDB = require('./config/db');
const User = require('./models/User');

/**
 * Script idempotente para crear o actualizar el usuario Administrador en MongoDB Atlas.
 * Lee las credenciales exclusivamente desde variables de entorno (ADMIN_EMAIL, ADMIN_PASSWORD, ADMIN_NOMBRE).
 * No modifica ni elimina productos ni otros usuarios existentes.
 * Uso: npm run seed:admin
 */
const seedAdmin = async () => {
  try {
    const adminEmail = (process.env.ADMIN_EMAIL || '').trim().toLowerCase();
    const adminPassword = process.env.ADMIN_PASSWORD || '';
    const adminNombre = (
      process.env.ADMIN_NOMBRE || 'Administrador Hermanos Jota'
    ).trim();

    if (!adminEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(adminEmail)) {
      throw new Error(
        'Debés configurar una dirección válida en ADMIN_EMAIL dentro de backend/.env.'
      );
    }

    if (typeof adminPassword !== 'string' || adminPassword.length < 5) {
      throw new Error(
        'Debés configurar ADMIN_PASSWORD (mínimo 5 caracteres) dentro de backend/.env.'
      );
    }

    await conectarDB();

    let adminUser = await User.findOne({ email: adminEmail }).select('+password');

    if (adminUser) {
      adminUser.nombre = adminNombre;
      adminUser.password = adminPassword;
      adminUser.rol = 'admin';
      await adminUser.save();
      console.log(`✅ Usuario administrador actualizado: ${adminUser.email}`);
    } else {
      adminUser = new User({
        nombre: adminNombre,
        email: adminEmail,
        password: adminPassword,
        rol: 'admin',
      });
      await adminUser.save();
      console.log(`✅ Usuario administrador creado: ${adminUser.email}`);
    }

    await mongoose.disconnect();
    process.exit(0);
  } catch (error) {
    console.error(`❌ Error al inicializar el administrador: ${error.message}`);
    await mongoose.disconnect().catch(() => {});
    process.exit(1);
  }
};

seedAdmin();
