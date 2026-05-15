const express = require('express');
const { 
    submitContact, 
    getAllMessages, 
    updateMessageStatus, 
    deleteMessage 
} = require('../controllers/contactController');

const router = express.Router();

router.route('/contact').post(submitContact);
router.route('/messages').get(getAllMessages);
router.route('/message/:id')
    .put(updateMessageStatus)
    .delete(deleteMessage);

module.exports = router;
