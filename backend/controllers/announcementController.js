const Announcement = require('../models/announcementModel');

// Get Announcement
exports.getAnnouncement = async (req, res) => {
    try {
        let announcement = await Announcement.findOne();
        if (!announcement) {
            announcement = await Announcement.create({ text: "For a limited time, enjoy a 20% discount on all our products!" });
        }
        res.status(200).json({
            success: true,
            announcement
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

// Update Announcement
exports.updateAnnouncement = async (req, res) => {
    try {
        let announcement = await Announcement.findOne();
        if (announcement) {
            announcement = await Announcement.findByIdAndUpdate(announcement._id, req.body, {
                new: true,
                runValidators: true
            });
        } else {
            announcement = await Announcement.create(req.body);
        }

        res.status(200).json({
            success: true,
            announcement
        });
    } catch (error) {
        res.status(400).json({
            success: false,
            message: error.message
        });
    }
};
