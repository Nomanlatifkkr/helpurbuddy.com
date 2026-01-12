const express = require('express');
const router = express.Router();
const categoryController = require('../controller/categoryController');
const { protect, admin } = require('../Middleware/authMiddleware');

// Public routes
router.get('/', categoryController.getAllCategories);
router.get('/:slug', categoryController.getCategoryBySlug);

// Admin routes
router.use(protect);
router.use(admin);

router.post('/initialize', categoryController.initializeCategories);
router.get('/:slug/subcategories', categoryController.getCategoryWithSubcategories);
router.put('/:id', categoryController.updateCategory);
router.post('/:categoryId/subcategories', categoryController.addSubcategory);
router.put('/:categoryId/subcategories/:subcategoryId', categoryController.updateSubcategory);
router.delete('/:categoryId/subcategories/:subcategoryId', categoryController.deleteSubcategory);

module.exports = router;