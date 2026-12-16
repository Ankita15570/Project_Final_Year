const router = require('express').Router();
const { getAll, create, update, remove, download } = require('../controllers/labReportController');
const { protect, authorize } = require('../middleware/auth');

router.use(protect);
router.get('/', getAll);
router.get('/:id/download', download);
router.post('/', authorize('admin', 'doctor'), create);
router.put('/:id', authorize('admin', 'doctor'), update);
router.delete('/:id', authorize('admin', 'doctor'), remove);

module.exports = router;
