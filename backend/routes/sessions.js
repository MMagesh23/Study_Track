const router = require('express').Router();
const auth = require('../middleware/auth');
const c = require('../controllers/sessionController');
router.use(auth);
router.get('/', c.getSessions);
router.post('/', c.createSession);
router.put('/:id', c.updateSession);
router.delete('/:id', c.deleteSession);
module.exports = router;
