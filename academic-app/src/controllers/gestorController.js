const Curso = require('../models/Curso');
const UnidadeCurricular = require('../models/UnidadeCurricular');
const PlanoEstudos = require('../models/PlanoEstudos');
const FichaAluno = require('../models/FichaAluno');

exports.getDashboard = async (req, res) => {
  const totalCursos = await Curso.countDocuments({ ativo: true });
  const totalUCs = await UnidadeCurricular.countDocuments({ ativa: true });
  const fichasPendentes = await FichaAluno.countDocuments({ estado: 'submetida' });
  res.render('gestor/dashboard', { title: 'Painel do Gestor Pedagógico', totalCursos, totalUCs, fichasPendentes });
};

// Cursos
exports.getCursos = async (req, res) => {
  const cursos = await Curso.find().sort('nome');
  res.render('gestor/cursos', { title: 'Gestão de Cursos', cursos });
};

exports.getNewCurso = (req, res) => res.render('gestor/curso-form', { title: 'Novo Curso', curso: null });

exports.postNewCurso = async (req, res) => {
  const { nome, codigo, descricao, duracao } = req.body;
  try {
    await Curso.create({ nome, codigo, descricao, duracao, criadoPor: req.session.user._id });
    req.flash('success', 'Curso criado com sucesso.');
    res.redirect('/gestor/cursos');
  } catch (err) {
    req.flash('error', 'Erro ao criar curso: ' + (err.code === 11000 ? 'Código já existe.' : err.message));
    res.redirect('/gestor/cursos/novo');
  }
};

exports.getEditCurso = async (req, res) => {
  const curso = await Curso.findById(req.params.id);
  if (!curso) { req.flash('error', 'Curso não encontrado.'); return res.redirect('/gestor/cursos'); }
  res.render('gestor/curso-form', { title: 'Editar Curso', curso });
};

exports.putCurso = async (req, res) => {
  const { nome, codigo, descricao, duracao, ativo } = req.body;
  try {
    await Curso.findByIdAndUpdate(req.params.id, { nome, codigo, descricao, duracao, ativo: ativo === 'on' });
    req.flash('success', 'Curso atualizado.');
    res.redirect('/gestor/cursos');
  } catch (err) {
    req.flash('error', 'Erro ao atualizar curso.');
    res.redirect('/gestor/cursos');
  }
};

exports.toggleCurso = async (req, res) => {
  const curso = await Curso.findById(req.params.id);
  if (curso) { curso.ativo = !curso.ativo; await curso.save(); }
  req.flash('success', `Curso ${curso.ativo ? 'ativado' : 'desativado'}.`);
  res.redirect('/gestor/cursos');
};

// UCs
exports.getUCs = async (req, res) => {
  const ucs = await UnidadeCurricular.find().sort('nome');
  res.render('gestor/ucs', { title: 'Unidades Curriculares', ucs });
};

exports.getNewUC = (req, res) => res.render('gestor/uc-form', { title: 'Nova UC', uc: null });

exports.postNewUC = async (req, res) => {
  const { nome, codigo, creditos, descricao } = req.body;
  try {
    await UnidadeCurricular.create({ nome, codigo, creditos, descricao, criadaPor: req.session.user._id });
    req.flash('success', 'Unidade Curricular criada.');
    res.redirect('/gestor/ucs');
  } catch (err) {
    req.flash('error', 'Erro: ' + (err.code === 11000 ? 'Código já existe.' : err.message));
    res.redirect('/gestor/ucs/nova');
  }
};

exports.getEditUC = async (req, res) => {
  const uc = await UnidadeCurricular.findById(req.params.id);
  if (!uc) { req.flash('error', 'UC não encontrada.'); return res.redirect('/gestor/ucs'); }
  res.render('gestor/uc-form', { title: 'Editar UC', uc });
};

exports.putUC = async (req, res) => {
  const { nome, codigo, creditos, descricao, ativa } = req.body;
  try {
    await UnidadeCurricular.findByIdAndUpdate(req.params.id, { nome, codigo, creditos, descricao, ativa: ativa === 'on' });
    req.flash('success', 'UC atualizada.');
    res.redirect('/gestor/ucs');
  } catch (err) {
    req.flash('error', 'Erro ao atualizar UC.');
    res.redirect('/gestor/ucs');
  }
};

// Plano de Estudos
exports.getPlanoEstudos = async (req, res) => {
  const cursos = await Curso.find({ ativo: true });
  const { cursoId } = req.query;
  let plano = [], cursоSel = null;
  if (cursoId) {
    plano = await PlanoEstudos.find({ curso: cursoId }).populate('uc').sort('ano semestre');
    cursоSel = await Curso.findById(cursoId);
  }
  const ucs = await UnidadeCurricular.find({ ativa: true });
  res.render('gestor/plano-estudos', { title: 'Plano de Estudos', cursos, plano, cursoSelecionado: cursоSel, ucs, cursoId });
};

exports.postPlanoEstudos = async (req, res) => {
  const { curso, uc, ano, semestre, obrigatoria } = req.body;
  try {
    await PlanoEstudos.create({ curso, uc, ano, semestre, obrigatoria: obrigatoria === 'on' });
    req.flash('success', 'UC adicionada ao plano.');
  } catch (err) {
    req.flash('error', err.code === 11000 ? 'Esta UC já existe neste curso.' : 'Erro ao adicionar UC.');
  }
  res.redirect(`/gestor/plano-estudos?cursoId=${curso}`);
};

exports.deletePlanoEstudos = async (req, res) => {
  const entrada = await PlanoEstudos.findById(req.params.id);
  const cursoId = entrada?.curso;
  await PlanoEstudos.findByIdAndDelete(req.params.id);
  req.flash('success', 'UC removida do plano.');
  res.redirect(`/gestor/plano-estudos?cursoId=${cursoId}`);
};

// Fichas de Aluno
exports.getFichas = async (req, res) => {
  const { estado } = req.query;
  const filtro = estado ? { estado } : {};
  const fichas = await FichaAluno.find(filtro)
    .populate('aluno', 'nome email')
    .populate('curso', 'nome')
    .populate('validadoPor', 'nome')
    .sort('-updatedAt');
  res.render('gestor/fichas', { title: 'Fichas de Aluno', fichas, filtroAtual: estado || 'todos' });
};

exports.getFichaDetalhe = async (req, res) => {
  const ficha = await FichaAluno.findById(req.params.id)
    .populate('aluno', 'nome email')
    .populate('curso', 'nome')
    .populate('validadoPor', 'nome');
  if (!ficha) { req.flash('error', 'Ficha não encontrada.'); return res.redirect('/gestor/fichas'); }
  res.render('gestor/ficha-detalhe', { title: 'Detalhe da Ficha', ficha });
};

exports.decidirFicha = async (req, res) => {
  const { decisao, observacoes } = req.body;
  try {
    const ficha = await FichaAluno.findById(req.params.id);
    if (!ficha || ficha.estado !== 'submetida') {
      req.flash('error', 'Ficha não encontrada ou já processada.');
      return res.redirect('/gestor/fichas');
    }
    ficha.estado = decisao === 'aprovar' ? 'aprovada' : 'rejeitada';
    ficha.validadoPor = req.session.user._id;
    ficha.dataValidacao = new Date();
    ficha.observacoes = observacoes;
    await ficha.save();
    req.flash('success', `Ficha ${ficha.estado} com sucesso.`);
    res.redirect('/gestor/fichas');
  } catch (err) {
    req.flash('error', 'Erro ao processar ficha.');
    res.redirect('/gestor/fichas');
  }
};
