const express = require('express');
const router = express.Router();
const authController = require('../controllers/authController');
const { isAuthenticated } = require('../middleware/auth');

router.get('/login', authController.getLogin);
router.post('/login', authController.postLogin);
router.get('/logout', authController.logout);
router.get('/registo', authController.getRegisto);
router.post('/registo', authController.postRegisto);
router.get('/dashboard', isAuthenticated, authController.getDashboard);
router.get('/', (req, res) => res.redirect('/login'));

module.exports = router;
