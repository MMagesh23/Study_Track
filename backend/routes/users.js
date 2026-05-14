// users.js
const router = require('express').Router();
const auth = require('../middleware/auth');
const { updateProfile, changePassword } = require('../controllers/userController');
router.put('/profile', auth, updateProfile);
router.put('/password', auth, changePassword);
module.exports = router;
