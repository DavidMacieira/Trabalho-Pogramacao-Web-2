const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const utilizadorSchema = new mongoose.Schema({
  nome: { type: String, required: true, trim: true },
  email: { type: String, required: true, unique: true, lowercase: true, trim: true },
  password: { type: String, required: true },
  perfil: { type: String, enum: ['aluno', 'funcionario', 'gestor'], required: true },
  ativo: { type: Boolean, default: true }
}, { timestamps: true });

utilizadorSchema.pre('save', async function (next) {
  if (!this.isModified('password')) return next();
  this.password = await bcrypt.hash(this.password, 12);
  next();
});

utilizadorSchema.methods.verificarPassword = function (password) {
  return bcrypt.compare(password, this.password);
};

module.exports = mongoose.model('Utilizador', utilizadorSchema);
