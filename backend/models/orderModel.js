const mongoose = require('mongoose');

const orderSchema = new mongoose.Schema({
    orderId: {
        type: String,
        required: true,
        unique: true
    },
    date: {
        type: String,
        required: true
    },
    customer: {
        type: String,
        required: [true, 'Please enter customer name']
    },
    email: {
        type: String,
        required: [true, 'Please enter customer email']
    },
    payment: {
        type: String,
        default: 'Pending'
    },
    total: {
        type: Number,
        required: true
    },
    delivery: {
        type: String,
        default: 'N/A'
    },
    items: {
        type: Number,
        default: 1
    },
    fulfillment: {
        type: String,
        default: 'Unfulfilled'
    },
    product: {
        type: String,
        required: true
    },
    createdAt: {
        type: Date,
        default: Date.now
    }
});

module.exports = mongoose.model('Order', orderSchema);
