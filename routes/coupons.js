
const express = require('express');
const router = express.Router();
const Coupon = require('../models/Coupon');
const { protect, authorize } = require('../middleware/auth');

// Validate coupon
router.post('/validate', protect, async (req, res) => {
  try {
    const { code, cartTotal } = req.body;
    const coupon = await Coupon.findOne({ 
      code: code.toUpperCase(),
      isActive: true,
      validFrom: { $lte: Date.now() },
      validUntil: { $gte: Date.now() }
    });
    if (!coupon) {
      return res.status(404).json({ success: false, message: 'Invalid coupon' });
    }
    if (coupon.usageLimit && coupon.usedCount >= coupon.usageLimit) {
      return res.status(400).json({ success: false, message: 'Usage limit reached' });
    }
    if (cartTotal < coupon.minPurchase) {
      return res.status(400).json({ success: false, message: `Min purchase: ₦${coupon.minPurchase}` });
    }
    let discount = coupon.discountType === 'percentage' 
      ? (cartTotal * coupon.discountValue) / 100 
      : coupon.discountValue;
    if (coupon.maxDiscount) discount = Math.min(discount, coupon.maxDiscount);
    res.json({
      success: true,
      coupon: {
        code: coupon.code,
        discount: Math.round(discount),
        newTotal: Math.round(cartTotal - discount)
      }
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// Create coupon (Admin)
router.post('/', protect, authorize('admin'), async (req, res) => {
  try {
    const coupon = await Coupon.create(req.body);
    res.status(201).json({ success: true, coupon });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// Get all coupons (Admin)
router.get('/', protect, authorize('admin'), async (req, res) => {
  try {
    const coupons = await Coupon.find().sort({ createdAt: -1 });
    res.json({ success: true, coupons });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

module.exports = router;
