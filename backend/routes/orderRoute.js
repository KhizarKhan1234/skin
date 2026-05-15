const express = require('express');
const { 
    getAllOrders, 
    createOrder, 
    updateOrder, 
    deleteOrder 
} = require('../controllers/orderController');

const router = express.Router();

router.route('/orders').get(getAllOrders);
router.route('/order/new').post(createOrder);
router.route('/order/:id')
    .put(updateOrder)
    .delete(deleteOrder);

module.exports = router;
