const mongoose = require('mongoose');

const reviewSchema = new mongoose.Schema({
    customer: {
        type: String,
        required: [true, 'Please enter customer name']
    },
    email: {
        type: String,
        required: [true, 'Please enter customer email']
    },
    product: {
        type: String,
        required: [true, 'Please enter product name']
    },
    rating: {
        type: Number,
        required: true,
        min: 1,
        max: 5
    },
    title: {
        type: String,
        required: true
    },
    text: {
        type: String,
        required: true
    },
    date: {
        type: String,
        required: true
    },
    status: {
        type: String,
        default: 'Pending',
        enum: ['Approved', 'Pending', 'Flagged']
    },
    reply: {
        type: String,
        default: ''
    },
    helpful: {
        type: Number,
        default: 0
    },
    createdAt: {
        type: Date,
        default: Date.now
    }
});

module.exports = mongoose.model('Review', reviewSchema);
