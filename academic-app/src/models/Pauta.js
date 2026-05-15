const mongoose = require('mongoose');

const notaSchema = new mongoose.Schema({
  aluno: { type: mongoose.Schema.Types.ObjectId, ref: 'Utilizador', required: true },
  nota: { type: Number, min: 0, max: 20, default: null },
  aprovado: { type: Boolean, default: null }
});

const pautaSchema = new mongoose.Schema({
  uc: { type: mongoose.Schema.Types.ObjectId, ref: 'UnidadeCurricular', required: true },
  curso: { type: mongoose.Schema.Types.ObjectId, ref: 'Curso', required: true },
  anoLetivo: { type: String, required: true },
  epoca: {
    type: String,
    enum: ['Normal', 'Recurso', 'Especial'],
    required: true
  },
  notas: [notaSchema],
  criadaPor: { type: mongoose.Schema.Types.ObjectId, ref: 'Utilizador', required: true },
  fechada: { type: Boolean, default: false }
}, { timestamps: true });

// Prevent duplicate pautas for same UC/course/year/epoch
pautaSchema.index({ uc: 1, curso: 1, anoLetivo: 1, epoca: 1 }, { unique: true });

module.exports = mongoose.model('Pauta', pautaSchema);
