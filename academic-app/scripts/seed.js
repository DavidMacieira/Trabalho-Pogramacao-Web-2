require('dotenv').config();
const mongoose = require('mongoose');
const Utilizador = require('../src/models/Utilizador');
const Curso = require('../src/models/Curso');
const UnidadeCurricular = require('../src/models/UnidadeCurricular');

async function seed() {
  try {
    await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/academic_db');
    console.log('--- Ligado ao MongoDB ---');

    // 1. CRIAR UTILIZADORES
    const contas = [
      { nome: 'Funcionário SA', email: 'funcionario@teste.pt', password: 'password123', perfil: 'funcionario' },
      { nome: 'Gestor Pedagógico', email: 'gestor@teste.pt', password: 'password123', perfil: 'gestor' }
    ];

    for (const conta of contas) {
      const existe = await Utilizador.findOne({ email: conta.email });
      if (!existe) {
        await Utilizador.create(conta);
        console.log(`✅ Utilizador criado: ${conta.email}`);
      }
    }

    const gestor = await Utilizador.findOne({ perfil: 'gestor' });

    // 2. CRIAR CURSOS (LISTA EXPANDIDA)
    const cursos = [
      { nome: 'Licenciatura em Engenharia Informática', codigo: 'LEI', duracao: 3 },
      { nome: 'Licenciatura em Gestão', codigo: 'LGE', duracao: 3 },
      { nome: 'Mestrado em Desenvolvimento Web', codigo: 'MDW', duracao: 2 },
      { nome: 'Licenciatura em Design Multimédia', codigo: 'LDM', duracao: 3 },
      { nome: 'Licenciatura em Engenharia Eletrotécnica', codigo: 'LEE', duracao: 3 },
      { nome: 'Mestrado em Inteligência Artificial', codigo: 'MIA', duracao: 2 },
      { nome: 'CTeSP em Redes e Sistemas', codigo: 'CTRS', duracao: 2 },
      { nome: 'Licenciatura em Marketing', codigo: 'LMKT', duracao: 3 }
    ];

    for (const c of cursos) {
      const existe = await Curso.findOne({ codigo: c.codigo });
      if (!existe) {
        await Curso.create({ ...c, criadoPor: gestor._id });
        console.log(`✅ Curso adicionado: ${c.nome}`);
      }
    }

    // 3. CRIAR UNIDADES CURRICULARES (LISTA EXPANDIDA)
    const ucs = [
      // Tecnologia e Programação
      { nome: 'Programação I', codigo: 'PROG1', creditos: 6 },
      { nome: 'Programação II', codigo: 'PROG2', creditos: 6 },
      { nome: 'Bases de Dados', codigo: 'BD', creditos: 6 },
      { nome: 'Redes de Computadores', codigo: 'REDES', creditos: 5 },
      { nome: 'Desenvolvimento Web', codigo: 'DWEB', creditos: 6 },
      { nome: 'Sistemas Operativos', codigo: 'SO', creditos: 6 },
      { nome: 'Segurança Informática', codigo: 'SEG', creditos: 5 },
      { nome: 'Inteligência Artificial', codigo: 'IA', creditos: 6 },
      
      // Matemática
      { nome: 'Matemática Discreta', codigo: 'MATD', creditos: 5 },
      { nome: 'Cálculo I', codigo: 'CALC1', creditos: 6 },
      { nome: 'Álgebra Linear', codigo: 'ALGEBRA', creditos: 6 },
      { nome: 'Estatística Aplicada', codigo: 'ESTAT', creditos: 5 },

      // Gestão e Marketing
      { nome: 'Contabilidade Financeira', codigo: 'CONT1', creditos: 6 },
      { nome: 'Microeconomia', codigo: 'MEC', creditos: 5 },
      { nome: 'Marketing Digital', codigo: 'MKTDIG', creditos: 4 },
      { nome: 'Gestão de Projetos', codigo: 'GP', creditos: 6 },

      // Design e Outros
      { nome: 'Design Gráfico', codigo: 'DG', creditos: 6 },
      { nome: 'User Experience (UX)', codigo: 'UX', creditos: 5 },
      { nome: 'Circuitos Elétricos', codigo: 'CE', creditos: 6 },
      { nome: 'Sistemas Digitais', codigo: 'SDIG', creditos: 5 }
    ];

    for (const u of ucs) {
      const existe = await UnidadeCurricular.findOne({ codigo: u.codigo });
      if (!existe) {
        await UnidadeCurricular.create({ ...u, criadaPor: gestor._id });
        console.log(`✅ UC adicionada: ${u.nome}`);
      }
    }

    console.log('\n--- SEED CONCLUÍDO COM SUCESSO ---');
  } catch (error) {
    console.error('❌ Erro durante o seed:', error);
  } finally {
    await mongoose.disconnect();
    console.log('Desligado do MongoDB.');
  }
}

seed();