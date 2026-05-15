const mongoose = require('mongoose');

const bannerSchema = new mongoose.Schema({
    title: {
        type: String,
        required: [true, 'Please enter banner title']
    },
    image: {
        type: String, // Store base64 or URL
        required: [true, 'Please upload a banner image']
    },
    link: {
        type: String,
        default: '/'
    },
    active: {
        type: Boolean,
        default: true
    },
    createdAt: {
        type: Date,
        default: Date.now
    }
});

module.exports = mongoose.model('Banner', bannerSchema);
