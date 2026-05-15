const Utilizador = require('../models/Utilizador');

exports.getLogin = (req, res) => {
  if (req.session.user) return res.redirect('/dashboard');
  res.render('auth/login', { title: 'Login' });
};

exports.postLogin = async (req, res) => {
  const { email, password } = req.body;
  if (!email || !password) {
    req.flash('error', 'Preencha todos os campos.');
    return res.redirect('/login');
  }
  try {
    const user = await Utilizador.findOne({ email, ativo: true });
    if (!user) {
      req.flash('error', 'Email ou password incorretos.');
      return res.redirect('/login');
    }
    const passwordCorreta = await user.verificarPassword(password);
    if (!passwordCorreta) {
      req.flash('error', 'Email ou password incorretos.');
      return res.redirect('/login');
    }
    req.session.user = { _id: user._id, nome: user.nome, email: user.email, perfil: user.perfil };
    req.session.save((err) => {
      if (err) { return res.redirect('/login'); }
      res.redirect('/dashboard');
    });
  } catch (err) {
    req.flash('error', 'Erro: ' + err.message);
    res.redirect('/login');
  }
};

exports.logout = (req, res) => {
  req.session.destroy(() => res.redirect('/login'));
};

exports.getDashboard = (req, res) => {
  const { perfil } = req.session.user;
  if (perfil === 'aluno') return res.redirect('/aluno/dashboard');
  if (perfil === 'funcionario') return res.redirect('/funcionario/dashboard');
  if (perfil === 'gestor') return res.redirect('/gestor/dashboard');
  res.redirect('/login');
};

exports.getRegisto = (req, res) => {
  res.render('auth/registo', { title: 'Registo' });
};

exports.postRegisto = async (req, res) => {
  console.log('BODY:', req.body);
  const nome = (req.body.nome || '').trim();
  const email = (req.body.email || '').trim();
  const password = req.body.password || '';
  const password2 = req.body.password2 || '';
  const perfil = 'aluno';

  if (!nome || !email || !password || !password2) {
    req.flash('error', 'Preencha todos os campos.');
    return res.redirect('/registo');
  }
  if (password !== password2) {
    req.flash('error', 'As passwords nao coincidem.');
    return res.redirect('/registo');
  }
  if (password.length < 8) {
    req.flash('error', 'A password deve ter pelo menos 8 caracteres.');
    return res.redirect('/registo');
  }
  try {
    const existe = await Utilizador.findOne({ email });
    if (existe) {
      req.flash('error', 'Email ja registado.');
      return res.redirect('/registo');
    }
    await Utilizador.create({ nome, email, password, perfil });
    req.flash('success', 'Conta criada! Faca login.');
    res.redirect('/login');
  } catch (err) {
    console.error('Erro registo:', err);
    req.flash('error', 'Erro: ' + err.message);
    res.redirect('/registo');
  }
};
