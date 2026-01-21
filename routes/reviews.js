const express = require('express');
const router = express.Router();
const Review = require('../models/Review');
const Product = require('../models/Product');
const Order = require('../models/Order');
const { protect } = require('../middleware/auth');

// Get product reviews
router.get('/product/:productId', async (req, res) => {
  try {
    const reviews = await Review.find({ product: req.params.productId })
      .populate('user', 'name')
      .sort({ createdAt: -1 });
    res.json({ success: true, reviews });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// Create review
router.post('/', protect, async (req, res) => {
  try {
    const { productId, rating, comment } = req.body;
    const product = await Product.findById(productId);
    if (!product) {
      return res.status(404).json({ success: false, message: 'Product not found' });
    }
    const hasPurchased = await Order.findOne({
      user: req.user._id,
      'orderItems.product': productId,
      isPaid: true
    });
    if (!hasPurchased) {
      return res.status(400).json({ success: false, message: 'Must purchase to review' });
    }
    const review = await Review.create({ product: productId, user: req.user._id, rating, comment });
    const reviews = await Review.find({ product: productId });
    product.ratings.average = reviews.reduce((acc, r) => r.rating + acc, 0) / reviews.length;
    product.ratings.count = reviews.length;
    await product.save();
    await review.populate('user', 'name');
    res.status(201).json({ success: true, review });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// Delete review
router.delete('/:id', protect, async (req, res) => {
  try {
    const review = await Review.findById(req.params.id);
    if (review.user.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return res.status(403).json({ success: false, message: 'Not authorized' });
    }
    const productId = review.product;
    await review.deleteOne();
    const reviews = await Review.find({ product: productId });
    await Product.findByIdAndUpdate(productId, {
      'ratings.average': reviews.length > 0 ? reviews.reduce((acc, r) => r.rating + acc, 0) / reviews.length : 0,
      'ratings.count': reviews.length
    });
    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

module.exports = router;

