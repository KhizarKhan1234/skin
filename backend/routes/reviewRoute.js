const express = require('express');
const { 
    getAllReviews, 
    createReview, 
    updateReview, 
    deleteReview 
} = require('../controllers/reviewController');

const router = express.Router();

router.route('/reviews').get(getAllReviews);
router.route('/review/new').post(createReview);
router.route('/review/:id')
    .put(updateReview)
    .delete(deleteReview);

module.exports = router;
