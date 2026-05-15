const mongoose = require('mongoose');
const Product = require('./models/productModel');
const dotenv = require('dotenv');

dotenv.config();

mongoose.connect(process.env.MONGO_URI).then(async () => {
  console.log('Connected to MongoDB');
  
  await Product.deleteMany();
  
  const products = [
    {
      name: 'C-PERI SERUM',
      price: 120,
      description: 'Vitamin C serum for radiant skin.',
      category: 'Skincare',
      image: '/serum.png',
      stock: 50
    },
    {
      name: 'Botanica Luxe Cream',
      price: 98,
      description: 'Deeply nourishing cream.',
      category: 'Skincare',
      image: '/cream.png',
      stock: 30
    }
  ];

  await Product.insertMany(products);
  console.log('Products seeded!');
  process.exit();
}).catch(err => {
  console.error(err);
  process.exit(1);
});
