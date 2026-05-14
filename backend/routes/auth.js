const router = require('express').Router();
const { body } = require('express-validator');
const { register, login, logout, getMe } = require('../controllers/authController');
const auth = require('../middleware/auth');

router.post('/register', [
  body('name').trim().notEmpty(),
  body('email').isEmail().normalizeEmail(),
  body('password').isLength({ min: 6 })
], register);

router.post('/login', login);
router.post('/logout', logout);
router.get('/me', auth, getMe);

module.exports = router;
