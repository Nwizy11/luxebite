const express = require('express');
const router = express.Router();
const axios = require('axios');
const Order = require('../models/Order');
const { protect } = require('../middleware/auth');
const { sendEmail } = require('../utils/email');

// Initialize payment
router.post('/initialize', protect, async (req, res) => {
  try {
    const { orderId, amount } = req.body;
    const order = await Order.findById(orderId);
    if (!order) {
      return res.status(404).json({ success: false, message: 'Order not found' });
    }
    const payload = {
      tx_ref: `LUX-${Date.now()}`,
      amount,
      currency: 'NGN',
      redirect_url: `${process.env.CLIENT_URL}/payment/callback`,
      customer: { email: req.user.email, name: req.user.name },
      meta: { orderId }
    };
    const response = await axios.post('https://api.flutterwave.com/v3/payments', payload, {
      headers: { Authorization: `Bearer ${process.env.FLUTTERWAVE_SECRET_KEY}` }
    });
    res.json({ success: true, data: response.data.data });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// Verify payment
router.post('/verify/:transactionId', protect, async (req, res) => {
  try {
    const response = await axios.get(
      `https://api.flutterwave.com/v3/transactions/${req.params.transactionId}/verify`,
      { headers: { Authorization: `Bearer ${process.env.FLUTTERWAVE_SECRET_KEY}` } }
    );
    const { data } = response.data;
    if (data.status === 'successful') {
      const order = await Order.findById(data.meta.orderId);
      order.isPaid = true;
      order.paidAt = Date.now();
      order.status = 'Processing';
      order.paymentResult = { id: data.id, status: data.status };
      await order.save();
      await sendEmail({
        to: req.user.email,
        subject: 'Payment Confirmed',
        html: `<h1>Payment Successful!</h1><p>Order #${order._id}</p>`
      });
      res.json({ success: true, order });
    } else {
      res.status(400).json({ success: false, message: 'Payment failed' });
    }
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// Webhook
router.post('/webhook', async (req, res) => {
  try {
    const signature = req.headers['verif-hash'];
    if (signature !== process.env.FLUTTERWAVE_SECRET_HASH) {
      return res.status(401).send();
    }
    const payload = req.body;
    if (payload.event === 'charge.completed' && payload.data.status === 'successful') {
      const order = await Order.findById(payload.data.meta.orderId);
      if (order && !order.isPaid) {
        order.isPaid = true;
        order.paidAt = Date.now();
        order.status = 'Processing';
        await order.save();
      }
    }
    res.status(200).send();
  } catch (error) {
    res.status(500).send();
  }
});

module.exports = router;
