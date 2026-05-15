const express = require('express');
const router = express.Router();
const gc = require('../controllers/gestorController');
const { isAuthenticated, isGestor } = require('../middleware/auth');

router.use(isAuthenticated, isGestor);

router.get('/dashboard', gc.getDashboard);
router.get('/cursos', gc.getCursos);
router.get('/cursos/novo', gc.getNewCurso);
router.post('/cursos/novo', gc.postNewCurso);
router.get('/cursos/:id/editar', gc.getEditCurso);
router.put('/cursos/:id', gc.putCurso);
router.post('/cursos/:id/toggle', gc.toggleCurso);
router.get('/ucs', gc.getUCs);
router.get('/ucs/nova', gc.getNewUC);
router.post('/ucs/nova', gc.postNewUC);
router.get('/ucs/:id/editar', gc.getEditUC);
router.put('/ucs/:id', gc.putUC);
router.get('/plano-estudos', gc.getPlanoEstudos);
router.post('/plano-estudos', gc.postPlanoEstudos);
router.delete('/plano-estudos/:id', gc.deletePlanoEstudos);
router.get('/fichas', gc.getFichas);
router.get('/fichas/:id', gc.getFichaDetalhe);
router.post('/fichas/:id/decidir', gc.decidirFicha);

module.exports = router;
