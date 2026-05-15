const mongoose = require('mongoose');

const matriculaSchema = new mongoose.Schema({
  aluno: { type: mongoose.Schema.Types.ObjectId, ref: 'Utilizador', required: true },
  curso: { type: mongoose.Schema.Types.ObjectId, ref: 'Curso', required: true },
  anoLetivo: { type: String, required: true }, // ex: "2024/2025"
  estado: {
    type: String,
    enum: ['pendente', 'aprovada', 'rejeitada'],
    default: 'pendente'
  },
  // Auditoria
  aprovadoPor: { type: mongoose.Schema.Types.ObjectId, ref: 'Utilizador' },
  dataDecisao: { type: Date },
  observacoes: { type: String, trim: true },
  motivoPedido: { type: String, trim: true }
}, { timestamps: true });

module.exports = mongoose.model('Matricula', matriculaSchema);
