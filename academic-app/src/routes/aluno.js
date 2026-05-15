const express = require('express');
const router = express.Router();
const alunoController = require('../controllers/alunoController');
const { isAuthenticated, isAluno } = require('../middleware/auth');
const upload = require('../middleware/upload');

router.use(isAuthenticated, isAluno);

router.get('/dashboard', alunoController.getDashboard);
router.get('/ficha', alunoController.getFicha);
router.post('/ficha', upload.single('fotografia'), alunoController.postFicha);
router.post('/ficha/submeter', alunoController.submeterFicha);
router.get('/matriculas', alunoController.getMatriculas);
router.post('/matriculas', alunoController.postMatricula);
router.get('/matriculas/:id/certificado', alunoController.getCertificado);

module.exports = router;