const express = require('express');
const { 
    getAllBanners, 
    createBanner, 
    updateBanner, 
    deleteBanner 
} = require('../controllers/bannerController');

const router = express.Router();

router.route('/banners').get(getAllBanners);
router.route('/banner/new').post(createBanner);
router.route('/banner/:id')
    .put(updateBanner)
    .delete(deleteBanner);

module.exports = router;
