const mongoose = require('mongoose');

const productSchema = new mongoose.Schema({
    name: {
        type: String,
        required: [true, 'Please enter product name'],
        trim: true
    },
    tagline: {
        type: String,
    },
    description: {
        type: String,
        required: [true, 'Please enter product description']
    },
    price: {
        type: Number,
        required: [true, 'Please enter product price'],
        maxLength: [8, 'Price cannot exceed 8 characters']
    },
    subscriptionPrice: {
        type: Number,
        default: 0
    },
    subscriptionDiscount: {
        type: Number,
        default: 20
    },
    rating: {
        type: Number,
        default: 5.0
    },
    image: {
        type: String, // Store base64 or URL
    },
    category: {
        type: String,
        required: [true, 'Please enter product category']
    },
    stock: {
        type: String,
        default: 'In Stock'
    },
    reviews: {
        type: Number,
        default: 0
    },
    benefits: [String],
    featured: {
        type: Boolean,
        default: false
    },
    createdAt: {
        type: Date,
        default: Date.now
    }
});

module.exports = mongoose.model('Product', productSchema);
