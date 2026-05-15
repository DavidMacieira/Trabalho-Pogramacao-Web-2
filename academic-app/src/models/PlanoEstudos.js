const mongoose = require('mongoose');

const planoEstudosSchema = new mongoose.Schema({
  curso: { type: mongoose.Schema.Types.ObjectId, ref: 'Curso', required: true },
  uc: { type: mongoose.Schema.Types.ObjectId, ref: 'UnidadeCurricular', required: true },
  ano: { type: Number, required: true, min: 1 },
  semestre: { type: Number, required: true, min: 1, max: 2 },
  obrigatoria: { type: Boolean, default: true }
}, { timestamps: true });

// Prevent same UC in same course/semester
planoEstudosSchema.index({ curso: 1, uc: 1 }, { unique: true });

module.exports = mongoose.model('PlanoEstudos', planoEstudosSchema);
