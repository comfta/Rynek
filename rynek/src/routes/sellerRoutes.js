const express = require('express');
const router = express.Router();
const sellerController = require('../controllers/sellerController');
const { isLoggedIn, isSeller } = require('../middleware/authMiddleware');

router.use(isLoggedIn, isSeller);


router.get('/dashboard', sellerController.getDashboard);
router.get('/add-product', sellerController.getAddProduct); 
router.post('/add-product', sellerController.postAddProduct); 

module.exports = router;