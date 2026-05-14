const router = require('express').Router();
const auth = require('../middleware/auth');
const c = require('../controllers/topicController');
router.use(auth);
router.get('/', c.getTopics);
router.post('/', c.createTopic);
router.put('/:id', c.updateTopic);
router.delete('/:id', c.deleteTopic);
module.exports = router;
