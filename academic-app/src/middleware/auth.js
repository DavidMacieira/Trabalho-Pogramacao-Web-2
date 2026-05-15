exports.isAuthenticated = (req, res, next) => {
  if (req.session.user) return next();
  req.flash('error', 'Por favor faça login para continuar.');
  res.redirect('/login');
};

exports.isAluno = (req, res, next) => {
  if (req.session.user && req.session.user.perfil === 'aluno') return next();
  req.flash('error', 'Acesso restrito a alunos.');
  res.redirect('/dashboard');
};

exports.isFuncionario = (req, res, next) => {
  if (req.session.user && req.session.user.perfil === 'funcionario') return next();
  req.flash('error', 'Acesso restrito a funcionários.');
  res.redirect('/dashboard');
};

exports.isGestor = (req, res, next) => {
  if (req.session.user && req.session.user.perfil === 'gestor') return next();
  req.flash('error', 'Acesso restrito a gestores pedagógicos.');
  res.redirect('/dashboard');
};

exports.isFuncionarioOrGestor = (req, res, next) => {
  if (req.session.user && ['funcionario', 'gestor'].includes(req.session.user.perfil)) return next();
  req.flash('error', 'Acesso não autorizado.');
  res.redirect('/dashboard');
};
