require('dotenv').config();
const mongoose = require('mongoose');
const Utilizador = require('../src/models/Utilizador');
const Curso = require('../src/models/Curso');
const UnidadeCurricular = require('../src/models/UnidadeCurricular');

async function seed() {
  await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/academic_db');
  console.log('Ligado ao MongoDB...');

  // Criar funcionário e gestor (se não existirem)
  const contas = [
    { nome: 'Funcionário SA', email: 'funcionario@teste.pt', password: 'password123', perfil: 'funcionario' },
    { nome: 'Gestor Pedagógico', email: 'gestor@teste.pt', password: 'password123', perfil: 'gestor' }
  ];

  for (const conta of contas) {
    const existe = await Utilizador.findOne({ email: conta.email });
    if (!existe) {
      await Utilizador.create(conta);
      console.log(`✅ Criado: ${conta.email} (${conta.perfil})`);
    } else {
      console.log(`⚠️  Já existe: ${conta.email}`);
    }
  }

  // Criar cursos de exemplo (se não existirem)
  const gestor = await Utilizador.findOne({ perfil: 'gestor' });
  const cursos = [
    { nome: 'Licenciatura em Engenharia Informática', codigo: 'LEI', duracao: 3 },
    { nome: 'Licenciatura em Gestão', codigo: 'LGE', duracao: 3 },
    { nome: 'Mestrado em Desenvolvimento Web', codigo: 'MDW', duracao: 2 }
  ];
  for (const c of cursos) {
    const existe = await Curso.findOne({ codigo: c.codigo });
    if (!existe) { await Curso.create({ ...c, criadoPor: gestor._id }); console.log(`✅ Curso: ${c.nome}`); }
  }

  // Criar UCs de exemplo (se não existirem)
  const ucs = [
    { nome: 'Programação I', codigo: 'PROG1', creditos: 6 },
    { nome: 'Programação II', codigo: 'PROG2', creditos: 6 },
    { nome: 'Bases de Dados', codigo: 'BD', creditos: 6 },
    { nome: 'Redes de Computadores', codigo: 'REDES', creditos: 5 },
    { nome: 'Desenvolvimento Web', codigo: 'DWEB', creditos: 6 },
    { nome: 'Matemática Discreta', codigo: 'MATD', creditos: 5 }
  ];
  for (const u of ucs) {
    const existe = await UnidadeCurricular.findOne({ codigo: u.codigo });
    if (!existe) { await UnidadeCurricular.create({ ...u, criadaPor: gestor._id }); console.log(`✅ UC: ${u.nome}`); }
  }

  console.log('\n✅ Concluído!\n');
  console.log('Credenciais:');
  console.log('  Funcionário: funcionario@teste.pt / password123');
  console.log('  Gestor:      gestor@teste.pt      / password123');

  await mongoose.disconnect();
}

seed().catch(err => { console.error(err); process.exit(1); });