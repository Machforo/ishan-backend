const express = require('express');
const router = express.Router();
const authMiddleware = require('../middleware/auth');
const dynamicPageController = require('../controllers/dynamicPageController');

router.get('/', dynamicPageController.getPages);
router.get('/:portal/:slug', dynamicPageController.getPageBySlug);
router.post('/', authMiddleware, dynamicPageController.createPage);
router.put('/:id', authMiddleware, dynamicPageController.updatePage);
router.delete('/:id', authMiddleware, dynamicPageController.deletePage);

module.exports = router;
