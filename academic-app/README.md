# Sistema de Gestão Académica
**Node.js + MongoDB | EJS | Express**

Trabalho prático de Programação Web II — adaptado de PHP/MySQL para Node.js/MongoDB.

---

## Tecnologias
- **Backend:** Node.js + Express.js
- **Base de Dados:** MongoDB + Mongoose (ODM)
- **Views:** EJS (Embedded JavaScript Templates)
- **Autenticação:** express-session + bcryptjs
- **Upload:** Multer (JPG/PNG, max 2MB)

## Pré-requisitos
- Node.js >= 18
- MongoDB >= 6 (local ou MongoDB Atlas)

## Instalação e Arranque

```bash
# 1. Instalar dependências
npm install

# 2. Configurar variáveis de ambiente
cp .env.example .env
# Editar .env com a sua MONGODB_URI e SESSION_SECRET

# 3. Popular BD com dados de teste
npm run seed

# 4. Iniciar servidor
npm start
# ou em modo desenvolvimento (auto-reload):
npm run dev
```

O servidor arranca em **http://localhost:3000**

## Credenciais de Teste (após seed)

| Perfil | Email | Password |
|---|---|---|
| Aluno | aluno@teste.pt | password123 |
| Funcionário | funcionario@teste.pt | password123 |
| Gestor Pedagógico | gestor@teste.pt | password123 |

---

## Estrutura do Projeto

```
academic-app/
├── src/
│   ├── app.js                  # Entrada principal
│   ├── config/
│   │   └── database.js         # Ligação MongoDB
│   ├── controllers/
│   │   ├── authController.js
│   │   ├── alunoController.js
│   │   ├── funcionarioController.js
│   │   └── gestorController.js
│   ├── middleware/
│   │   ├── auth.js             # Proteção de rotas por perfil
│   │   └── upload.js           # Multer (fotos)
│   ├── models/
│   │   ├── Utilizador.js
│   │   ├── Curso.js
│   │   ├── UnidadeCurricular.js
│   │   ├── PlanoEstudos.js
│   │   ├── FichaAluno.js
│   │   ├── Matricula.js
│   │   └── Pauta.js
│   ├── routes/
│   │   ├── auth.js
│   │   ├── aluno.js
│   │   ├── funcionario.js
│   │   └── gestor.js
│   └── views/
│       ├── partials/
│       ├── auth/
│       ├── aluno/
│       ├── funcionario/
│       └── gestor/
├── public/
│   ├── css/style.css
│   ├── js/main.js
│   └── uploads/               # Fotos dos alunos
├── scripts/
│   └── seed.js                # Dados iniciais
├── .env.example
├── package.json
└── README.md
```

## Perfis e Funcionalidades

### 🧑‍🎓 Aluno
- Criar/editar ficha de aluno com fotografia
- Submeter ficha para validação
- Pedido de matrícula/inscrição
- Consultar estados dos pedidos

### 🏢 Funcionário (Serviços Académicos)
- Listar e aprovar/rejeitar pedidos de matrícula (com auditoria)
- Criar pautas de avaliação (UC / ano letivo / época)
- Lançar e editar notas finais

### 👨‍💼 Gestor Pedagógico
- CRUD de Cursos e Unidades Curriculares
- Configuração do Plano de Estudos
- Aprovar/rejeitar fichas de aluno com observações

## Modelo de Dados (MongoDB)

| Coleção | Descrição |
|---|---|
| `utilizadors` | Utilizadores e perfis |
| `cursos` | Cursos disponíveis |
| `unidadecurriculars` | Unidades Curriculares |
| `planoestudos` | Associação Curso–UC–Ano/Semestre |
| `fichaalnos` | Ficha do aluno (estados: rascunho→submetida→aprovada/rejeitada) |
| `matriculas` | Pedidos de matrícula (pendente→aprovada/rejeitada) |
| `pautas` | Pautas de avaliação com notas |

## Fluxos de Estado

```
Ficha Aluno:  Rascunho → Submetida → Aprovada | Rejeitada
Matrícula:    Pendente → Aprovada | Rejeitada
```
