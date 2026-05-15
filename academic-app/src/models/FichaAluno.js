const mongoose = require('mongoose');

const fichaAlunoSchema = new mongoose.Schema({
  aluno: { type: mongoose.Schema.Types.ObjectId, ref: 'Utilizador', required: true, unique: true },
  // Dados pessoais
  nomeCompleto: { type: String, required: true, trim: true },
  dataNascimento: { type: Date, required: true },
  nacionalidade: { type: String, required: true, trim: true },
  bi_cc: { type: String, required: true, trim: true },
  nif: { type: String, trim: true },
  // Contacto
  morada: { type: String, required: true, trim: true },
  codigoPostal: { type: String, required: true, trim: true },
  telefone: { type: String, required: true, trim: true },
  // Curso pretendido
  curso: { type: mongoose.Schema.Types.ObjectId, ref: 'Curso', required: true },
  // Fotografia
  fotografia: { type: String }, // filename
  // Estado
  estado: {
    type: String,
    enum: ['rascunho', 'submetida', 'aprovada', 'rejeitada'],
    default: 'rascunho'
  },
  // Validação
  validadoPor: { type: mongoose.Schema.Types.ObjectId, ref: 'Utilizador' },
  dataValidacao: { type: Date },
  observacoes: { type: String, trim: true }
}, { timestamps: true });

module.exports = mongoose.model('FichaAluno', fichaAlunoSchema);
