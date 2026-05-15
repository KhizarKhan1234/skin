const express = require('express');
const cors = require('cors');
const cookieParser = require('cookie-parser');
const morgan = require('morgan');

const app = express();

// Middleware
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));
app.use(cors({
    origin: ['http://localhost:5173', 'http://localhost:5174'],
    credentials: true
}));
app.use(cookieParser());
app.use(morgan('dev'));

// Base Route
app.get('/', (req, res) => {
    res.status(200).json({
        success: true,
        message: 'Welcome to Skin Care Website API'
    });
});

// Import all routes
const product = require('./routes/productRoute');
const order = require('./routes/orderRoute');
const review = require('./routes/reviewRoute');
const banner = require('./routes/bannerRoute');
const contact = require('./routes/contactRoute');
const announcement = require('./routes/announcementRoute');

app.use('/api/v1', product);
app.use('/api/v1', order);
app.use('/api/v1', review);
app.use('/api/v1', banner);
app.use('/api/v1', contact);
app.use('/api/v1', announcement);

// Error Middleware (placeholder)
// const errorMiddleware = require('./middleware/error');
// app.use(errorMiddleware);

module.exports = app;
