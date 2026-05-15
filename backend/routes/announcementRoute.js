const express = require('express');
const { getAnnouncement, updateAnnouncement } = require('../controllers/announcementController');
const router = express.Router();

router.route('/announcement').get(getAnnouncement).put(updateAnnouncement);

module.exports = router;
