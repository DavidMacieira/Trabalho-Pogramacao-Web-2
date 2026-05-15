const mongoose = require('mongoose');

const connectDB = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/academic_db');
    console.log('MongoDB ligado com sucesso');
  } catch (err) {
    console.error('Erro ao ligar ao MongoDB:', err.message);
    process.exit(1);
  }
};

module.exports = connectDB;
