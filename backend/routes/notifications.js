const router = require('express').Router();
const { getAll, markAllRead, create, update, remove } = require('../controllers/notificationController');
const { protect } = require('../middleware/auth');

router.use(protect);
router.get('/', getAll);
router.post('/', create);
router.put('/mark-all-read', markAllRead);
router.put('/:id', update);
router.delete('/:id', remove);

module.exports = router;
