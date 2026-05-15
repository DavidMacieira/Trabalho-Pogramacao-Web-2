const FichaAluno = require('../models/FichaAluno');
const Matricula = require('../models/Matricula');
const Curso = require('../models/Curso');
const fs = require('fs');
const path = require('path');

exports.getDashboard = async (req, res) => {
  const alunoId = req.session.user._id;
  const ficha = await FichaAluno.findOne({ aluno: alunoId });
  const matriculas = await Matricula.find({ aluno: alunoId }).populate('curso');
  res.render('aluno/dashboard', { title: 'Painel do Aluno', ficha, matriculas });
};

// Ficha
exports.getFicha = async (req, res) => {
  const ficha = await FichaAluno.findOne({ aluno: req.session.user._id }).populate('curso');
  const cursos = await Curso.find({ ativo: true });
  res.render('aluno/ficha', { title: 'Ficha de Aluno', ficha, cursos });
};

exports.postFicha = async (req, res) => {
  const alunoId = req.session.user._id;
  const { nomeCompleto, dataNascimento, nacionalidade, bi_cc, nif, morada, codigoPostal, telefone, curso } = req.body;
  try {
    let ficha = await FichaAluno.findOne({ aluno: alunoId });
    const dados = { nomeCompleto, dataNascimento, nacionalidade, bi_cc, nif, morada, codigoPostal, telefone, curso };
    if (req.file) dados.fotografia = req.file.filename;

    if (ficha) {
      if (!['rascunho', 'rejeitada'].includes(ficha.estado)) {
        req.flash('error', 'Ficha já submetida ou aprovada, não pode editar.');
        return res.redirect('/aluno/ficha');
      }
      // Remove old photo if new one uploaded
      if (req.file && ficha.fotografia) {
        const oldPath = path.join(__dirname, '../../public/uploads', ficha.fotografia);
        if (fs.existsSync(oldPath)) fs.unlinkSync(oldPath);
      }
      dados.estado = 'rascunho';
      Object.assign(ficha, dados);
      await ficha.save();
    } else {
      await FichaAluno.create({ aluno: alunoId, ...dados });
    }
    req.flash('success', 'Ficha guardada com sucesso.');
    res.redirect('/aluno/ficha');
  } catch (err) {
    req.flash('error', 'Erro ao guardar ficha: ' + err.message);
    res.redirect('/aluno/ficha');
  }
};

exports.submeterFicha = async (req, res) => {
  try {
    const ficha = await FichaAluno.findOne({ aluno: req.session.user._id });
    if (!ficha) {
      req.flash('error', 'Preencha a ficha antes de submeter.');
      return res.redirect('/aluno/ficha');
    }
    if (ficha.estado !== 'rascunho' && ficha.estado !== 'rejeitada') {
      req.flash('error', 'Ficha já foi submetida.');
      return res.redirect('/aluno/ficha');
    }
    ficha.estado = 'submetida';
    await ficha.save();
    req.flash('success', 'Ficha submetida para validação.');
    res.redirect('/aluno/ficha');
  } catch (err) {
    req.flash('error', 'Erro ao submeter ficha.');
    res.redirect('/aluno/ficha');
  }
};

// Matrícula
exports.getMatriculas = async (req, res) => {
  const matriculas = await Matricula.find({ aluno: req.session.user._id }).populate('curso').sort('-createdAt');
  const ficha = await FichaAluno.findOne({ aluno: req.session.user._id });
  const cursos = await Curso.find({ ativo: true });
  res.render('aluno/matriculas', { title: 'As Minhas Matrículas', matriculas, ficha, cursos });
};

exports.postMatricula = async (req, res) => {
  const alunoId = req.session.user._id;
  const { curso, anoLetivo, motivoPedido } = req.body;
  try {
    const ficha = await FichaAluno.findOne({ aluno: alunoId, estado: 'aprovada' });
    if (!ficha) {
      req.flash('error', 'A sua ficha de aluno deve estar aprovada antes de pedir matrícula.');
      return res.redirect('/aluno/matriculas');
    }
    const existente = await Matricula.findOne({ aluno: alunoId, curso, anoLetivo });
    if (existente) {
      req.flash('error', 'Já existe uma matrícula para este curso e ano letivo.');
      return res.redirect('/aluno/matriculas');
    }
    await Matricula.create({ aluno: alunoId, curso, anoLetivo, motivoPedido });
    req.flash('success', 'Pedido de matrícula submetido.');
    res.redirect('/aluno/matriculas');
  } catch (err) {
    req.flash('error', 'Erro ao submeter pedido: ' + err.message);
    res.redirect('/aluno/matriculas');
  }
};
exports.getCertificado = async (req, res) => {
  const PDFDocument = require('pdfkit');
  const matricula = await Matricula.findById(req.params.id)
    .populate('curso', 'nome codigo duracao')
    .populate('aluno', 'nome email');

  // Verificar que pertence ao aluno e está aprovada
  if (!matricula || matricula.aluno._id.toString() !== req.session.user._id.toString()) {
    req.flash('error', 'Matrícula não encontrada.');
    return res.redirect('/aluno/matriculas');
  }
  if (matricula.estado !== 'aprovada') {
    req.flash('error', 'Só é possível gerar certificado de matrículas aprovadas.');
    return res.redirect('/aluno/matriculas');
  }

  // Obter ficha do aluno
  const FichaAluno = require('../models/FichaAluno');
  const ficha = await FichaAluno.findOne({ aluno: req.session.user._id });

  const doc = new PDFDocument({ size: 'A4', margin: 60 });

  res.setHeader('Content-Type', 'application/pdf');
  res.setHeader('Content-Disposition', `attachment; filename=certificado_matricula_${matricula._id}.pdf`);
  doc.pipe(res);

  const W = 595.28; // largura A4 em pontos

  // --- Borda decorativa ---
  doc.rect(20, 20, W - 40, 801.89 - 40).lineWidth(3).strokeColor('#0a2342').stroke();
  doc.rect(28, 28, W - 56, 801.89 - 56).lineWidth(1).strokeColor('#c9a84c').stroke();

  // --- Cabeçalho ---
  doc.moveDown(1);
  doc.fontSize(9).fillColor('#6b6b80').font('Helvetica')
    .text('INSTITUTO ACADÉMICO', { align: 'center', characterSpacing: 4 });

  doc.fontSize(26).fillColor('#0a2342').font('Helvetica-Bold')
    .text('Academia', { align: 'center' });

  // Linha dourada
  doc.moveTo(80, doc.y + 8).lineTo(W - 80, doc.y + 8)
    .lineWidth(1.5).strokeColor('#c9a84c').stroke();
  doc.moveDown(1.5);

  // --- Título ---
  doc.fontSize(14).fillColor('#6b6b80').font('Helvetica')
    .text('CERTIFICADO DE MATRÍCULA', { align: 'center', characterSpacing: 3 });
  doc.moveDown(0.5);

  doc.fontSize(9).fillColor('#9999aa').font('Helvetica')
    .text(`Ano Letivo ${matricula.anoLetivo}`, { align: 'center' });
  doc.moveDown(2);

  // --- Texto principal ---
  const nomeAluno = ficha ? ficha.nomeCompleto : matricula.aluno.nome;
  doc.fontSize(12).fillColor('#1a1a2e').font('Helvetica')
    .text('Certifica-se que', { align: 'center' });
  doc.moveDown(0.8);

  doc.fontSize(20).fillColor('#0a2342').font('Helvetica-Bold')
    .text(nomeAluno, { align: 'center' });
  doc.moveDown(0.8);

  doc.fontSize(12).fillColor('#1a1a2e').font('Helvetica')
    .text('se encontra devidamente matriculado/a no curso de', { align: 'center' });
  doc.moveDown(0.8);

  doc.fontSize(16).fillColor('#0a2342').font('Helvetica-Bold')
    .text(matricula.curso.nome, { align: 'center' });

  doc.fontSize(11).fillColor('#6b6b80').font('Helvetica')
    .text(`(${matricula.curso.codigo} · Duração: ${matricula.curso.duracao} ano(s))`, { align: 'center' });
  doc.moveDown(2);

  // --- Caixa de detalhes ---
  const boxX = 80, boxY = doc.y, boxW = W - 160;
  doc.rect(boxX, boxY, boxW, 110).fillAndStroke('#f4f2ee', '#ddd9d0');

  doc.fontSize(10).fillColor('#0a2342').font('Helvetica-Bold');
  const col1 = boxX + 20, col2 = boxX + boxW / 2;
  let rowY = boxY + 18;

  doc.text('Nº de Matrícula:', col1, rowY).font('Helvetica').fillColor('#1a1a2e')
    .text(matricula._id.toString().slice(-10).toUpperCase(), col1 + 120, rowY);

  rowY += 22;
  doc.font('Helvetica-Bold').fillColor('#0a2342')
    .text('Email:', col1, rowY).font('Helvetica').fillColor('#1a1a2e')
    .text(matricula.aluno.email, col1 + 120, rowY);

  rowY += 22;
  doc.font('Helvetica-Bold').fillColor('#0a2342')
    .text('Ano Letivo:', col1, rowY).font('Helvetica').fillColor('#1a1a2e')
    .text(matricula.anoLetivo, col1 + 120, rowY);

  rowY += 22;
  doc.font('Helvetica-Bold').fillColor('#0a2342')
    .text('Estado:', col1, rowY).font('Helvetica').fillColor('#1a6b3c')
    .text('✓ Aprovada', col1 + 120, rowY);

  doc.moveDown(7);

  // --- Data e assinatura ---
  const dataAtual = new Date().toLocaleDateString('pt-PT', {
    day: 'numeric', month: 'long', year: 'numeric'
  });

  doc.fontSize(10).fillColor('#6b6b80').font('Helvetica')
    .text(`Emitido em ${dataAtual}`, { align: 'center' });
  doc.moveDown(2.5);

  // Linha de assinatura
  const lineY = doc.y;
  doc.moveTo(160, lineY).lineTo(W - 160, lineY).lineWidth(1).strokeColor('#0a2342').stroke();
  doc.moveDown(0.4);
  doc.fontSize(10).fillColor('#0a2342').font('Helvetica-Bold')
    .text('Serviços Académicos', { align: 'center' });
  doc.fontSize(9).fillColor('#6b6b80').font('Helvetica')
    .text('Academia', { align: 'center' });

  doc.moveDown(2);

  // --- Rodapé ---
  doc.fontSize(8).fillColor('#9999aa').font('Helvetica')
    .text('Este documento foi gerado automaticamente e tem validade oficial.', { align: 'center' });

  doc.end();
};