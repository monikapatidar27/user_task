const express = require('express');
const router = express.Router();
const auth = require('../middleware/authMiddleware');

const categoryCtrl = require('../controllers/categoryController');
const serviceCtrl = require('../controllers/serviceController');


router.post('/category', auth, categoryCtrl.createCategory);
router.get('/categories', auth, categoryCtrl.listCategories);
router.put('/category/:categoryId', auth, categoryCtrl.updateCategory);
router.delete('/category/:categoryId', auth, categoryCtrl.deleteCategory);


router.post('/category/:categoryId/service', auth, serviceCtrl.createService);
router.get('/category/:categoryId/services', auth, serviceCtrl.listServices);
router.put('/category/:categoryId/service/:serviceId', auth, serviceCtrl.updateService);
router.delete('/category/:categoryId/service/:serviceId', auth, serviceCtrl.deleteService);

module.exports = router;
