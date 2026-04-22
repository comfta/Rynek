const express = require('express');
const router = express.Router();
const clientController = require('../controllers/clientController');
const { isLoggedIn, isClient } = require('../middleware/authMiddleware');

router.use(isLoggedIn, isClient);

router.get('/dashboard', clientController.getDashboard);
router.get('/add-to-cart/:id', clientController.addToCart); 
router.get('/cart', clientController.getCart);          
router.post('/checkout', clientController.checkout);    
router.get('/add-balance', clientController.getAddBalance);
router.post('/add-balance', clientController.postAddBalance);

module.exports = router;