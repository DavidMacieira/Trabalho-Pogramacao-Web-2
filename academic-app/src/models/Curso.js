const mongoose = require('mongoose');

const cursoSchema = new mongoose.Schema({
  nome: { type: String, required: true, trim: true },
  codigo: { type: String, required: true, unique: true, uppercase: true, trim: true },
  descricao: { type: String, trim: true },
  duracao: { type: Number, required: true, min: 1 }, // anos
  ativo: { type: Boolean, default: true },
  criadoPor: { type: mongoose.Schema.Types.ObjectId, ref: 'Utilizador' }
}, { timestamps: true });

module.exports = mongoose.model('Curso', cursoSchema);
