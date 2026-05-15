const express = require('express');
const router = express.Router();
const fc = require('../controllers/funcionarioController');
const { isAuthenticated, isFuncionario } = require('../middleware/auth');

router.use(isAuthenticated, isFuncionario);

router.get('/dashboard', fc.getDashboard);
router.get('/matriculas', fc.getMatriculas);
router.post('/matriculas/:id/decidir', fc.decidirMatricula);
router.get('/pautas', fc.getPautas);
router.get('/pautas/nova', fc.getNewPauta);
router.post('/pautas/nova', fc.postNewPauta);
router.get('/pautas/:id', fc.getPauta);
router.post('/pautas/:id/notas', fc.postLancarNotas);

module.exports = router;
