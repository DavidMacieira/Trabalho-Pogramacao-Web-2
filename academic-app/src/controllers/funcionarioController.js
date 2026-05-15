const Matricula = require('../models/Matricula');
const Pauta = require('../models/Pauta');
const Utilizador = require('../models/Utilizador');
const UnidadeCurricular = require('../models/UnidadeCurricular');
const Curso = require('../models/Curso');
const PlanoEstudos = require('../models/PlanoEstudos');

exports.getDashboard = async (req, res) => {
  const totalPendentes = await Matricula.countDocuments({ estado: 'pendente' });
  const totalPautas = await Pauta.countDocuments();
  res.render('funcionario/dashboard', { title: 'Painel do Funcionário', totalPendentes, totalPautas });
};

// Matrículas
exports.getMatriculas = async (req, res) => {
  const { estado } = req.query;
  const filtro = estado ? { estado } : {};
  const matriculas = await Matricula.find(filtro)
    .populate('aluno', 'nome email')
    .populate('curso', 'nome codigo')
    .populate('aprovadoPor', 'nome')
    .sort('-createdAt');
  res.render('funcionario/matriculas', { title: 'Gestão de Matrículas', matriculas, filtroAtual: estado || 'todos' });
};

exports.decidirMatricula = async (req, res) => {
  const { id } = req.params;
  const { decisao, observacoes } = req.body;
  try {
    const matricula = await Matricula.findById(id);
    if (!matricula || matricula.estado !== 'pendente') {
      req.flash('error', 'Pedido não encontrado ou já processado.');
      return res.redirect('/funcionario/matriculas');
    }
    matricula.estado = decisao === 'aprovar' ? 'aprovada' : 'rejeitada';
    matricula.aprovadoPor = req.session.user._id;
    matricula.dataDecisao = new Date();
    matricula.observacoes = observacoes;
    await matricula.save();
    req.flash('success', `Matrícula ${matricula.estado} com sucesso.`);
    res.redirect('/funcionario/matriculas');
  } catch (err) {
    req.flash('error', 'Erro ao processar matrícula.');
    res.redirect('/funcionario/matriculas');
  }
};

// Pautas
exports.getPautas = async (req, res) => {
  const pautas = await Pauta.find()
    .populate('uc', 'nome codigo')
    .populate('curso', 'nome')
    .populate('criadaPor', 'nome')
    .sort('-createdAt');
  res.render('funcionario/pautas', { title: 'Pautas de Avaliação', pautas });
};

exports.getNewPauta = async (req, res) => {
  const ucs = await UnidadeCurricular.find({ ativa: true });
  const cursos = await Curso.find({ ativo: true });
  res.render('funcionario/nova-pauta', { title: 'Nova Pauta', ucs, cursos });
};

exports.postNewPauta = async (req, res) => {
  const { uc, curso, anoLetivo, epoca } = req.body;
  try {
    const existente = await Pauta.findOne({ uc, curso, anoLetivo, epoca });
    if (existente) {
      req.flash('error', 'Já existe uma pauta para esta UC, curso, ano e época.');
      return res.redirect('/funcionario/pautas/nova');
    }
    // Get eligible students (approved enrollment)
    const matriculas = await Matricula.find({ curso, estado: 'aprovada' });
    const notas = matriculas.map(m => ({ aluno: m.aluno, nota: null }));
    await Pauta.create({ uc, curso, anoLetivo, epoca, notas, criadaPor: req.session.user._id });
    req.flash('success', 'Pauta criada com sucesso.');
    res.redirect('/funcionario/pautas');
  } catch (err) {
    req.flash('error', 'Erro ao criar pauta: ' + err.message);
    res.redirect('/funcionario/pautas/nova');
  }
};

exports.getPauta = async (req, res) => {
  const pauta = await Pauta.findById(req.params.id)
    .populate('uc', 'nome codigo')
    .populate('curso', 'nome')
    .populate('notas.aluno', 'nome email');
  if (!pauta) { req.flash('error', 'Pauta não encontrada.'); return res.redirect('/funcionario/pautas'); }
  res.render('funcionario/pauta-detalhe', { title: 'Pauta', pauta });
};

exports.postLancarNotas = async (req, res) => {
  const { id } = req.params;
  const { notas } = req.body; // { alunoId: nota, ... }
  try {
    const pauta = await Pauta.findById(id);
    if (!pauta || pauta.fechada) {
      req.flash('error', 'Pauta não encontrada ou já fechada.');
      return res.redirect('/funcionario/pautas');
    }
    for (const nota of pauta.notas) {
      const alunoId = nota.aluno.toString();
      if (notas[alunoId] !== undefined && notas[alunoId] !== '') {
        const val = parseFloat(notas[alunoId]);
        nota.nota = isNaN(val) ? null : Math.min(20, Math.max(0, val));
        nota.aprovado = nota.nota !== null ? nota.nota >= 10 : null;
      }
    }
    await pauta.save();
    req.flash('success', 'Notas lançadas com sucesso.');
    res.redirect(`/funcionario/pautas/${id}`);
  } catch (err) {
    req.flash('error', 'Erro ao lançar notas.');
    res.redirect(`/funcionario/pautas/${id}`);
  }
};
