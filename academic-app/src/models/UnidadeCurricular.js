const mongoose = require('mongoose');

const ucSchema = new mongoose.Schema({
  nome: { type: String, required: true, trim: true },
  codigo: { type: String, required: true, unique: true, uppercase: true, trim: true },
  creditos: { type: Number, required: true, min: 1 },
  descricao: { type: String, trim: true },
  ativa: { type: Boolean, default: true },
  criadaPor: { type: mongoose.Schema.Types.ObjectId, ref: 'Utilizador' }
}, { timestamps: true });

module.exports = mongoose.model('UnidadeCurricular', ucSchema);
