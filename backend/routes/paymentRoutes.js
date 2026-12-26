// backend/routes/paymentRoutes.js

const express = require('express');
const router = express.Router();
const stripe = require('stripe')(process.env.STRIPE_SECRET_KEY);
const Order = require('../models/Order');
const { protect } = require('../middleware/auth');

console.log('✅ Payment routes loaded successfully!');

// ============================================
// CREATE STRIPE CHECKOUT SESSION
// ============================================
router.post('/create-checkout-session', protect, async (req, res) => {
  try {
    console.log('📡 POST /api/payments/create-checkout-session called');
    const { orderId, total, items, customerEmail } = req.body;

    // ✅ Validate required fields
    if (!orderId || !items || items.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'Order ID and items are required'
      });
    }

    // ✅ Get frontend URL from .env or use default
    const frontendUrl = process.env.FRONTEND_URL || 'http://localhost:5173';

    // ✅ Create Stripe session
    const session = await stripe.checkout.sessions.create({
      payment_method_types: ['card'],
      line_items: items.map(item => ({
        price_data: {
          currency: 'usd',
          product_data: {
            name: item.name,
            images: item.image ? [item.image] : [],
          },
          unit_amount: Math.round(item.price * 100), // Convert to cents
        },
        quantity: item.quantity || 1,
      })),
      mode: 'payment',
      success_url: `${frontendUrl}/order-success?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${frontendUrl}/order-failed`,
      customer_email: customerEmail || 'customer@email.com',
      metadata: {
        orderId: orderId,
      },
    });

    // ✅ Save session ID in order
    await Order.findOneAndUpdate(
      { orderId: orderId },
      { 
        stripeSessionId: session.id,
        paymentStatus: 'pending'
      }
    );

    console.log(`✅ Stripe session created for order: ${orderId}`);
    console.log(`   🔗 Session URL: ${session.url}`);

    res.json({
      success: true,
      url: session.url,
      sessionId: session.id
    });

  } catch (error) {
    console.error('❌ Stripe session error:', error);
    res.status(500).json({
      success: false,
      message: error.message || 'Failed to create payment session'
    });
  }
});

// ============================================
// VERIFY PAYMENT
// ============================================
router.get('/verify/:sessionId', protect, async (req, res) => {
  try {
    console.log(`📡 GET /api/payments/verify/${req.params.sessionId}`);
    const { sessionId } = req.params;

    if (!sessionId) {
      return res.status(400).json({
        success: false,
        message: 'Session ID is required'
      });
    }

    // ✅ Retrieve session from Stripe
    const session = await stripe.checkout.sessions.retrieve(sessionId);
    
    console.log(`   📊 Payment Status: ${session.payment_status}`);
    console.log(`   💰 Amount: ${session.amount_total / 100} ${session.currency}`);

    // ✅ If payment is successful, update order
    if (session.payment_status === 'paid') {
      const order = await Order.findOneAndUpdate(
        { stripeSessionId: sessionId },
        { 
          paymentStatus: 'paid',
          stripePaymentId: session.payment_intent,
          status: 'Processing'
        },
        { new: true }
      );

      if (order) {
        console.log(`✅ Order ${order.orderId} payment confirmed!`);
      } else {
        console.log(`⚠️ Order not found for session: ${sessionId}`);
      }
    }

    res.json({
      success: true,
      paymentStatus: session.payment_status,
      customerEmail: session.customer_email,
      amountTotal: session.amount_total / 100, // Convert back to dollars
      currency: session.currency,
      orderId: session.metadata?.orderId || null
    });

  } catch (error) {
    console.error('❌ Payment verification error:', error);
    res.status(500).json({
      success: false,
      message: error.message || 'Failed to verify payment'
    });
  }
});

// ============================================
// ✅ WEBHOOK - Payment Confirmation (Optional)
// ============================================
router.post('/webhook', express.raw({ type: 'application/json' }), async (req, res) => {
  const sig = req.headers['stripe-signature'];
  let event;

  try {
    // ✅ Use webhook secret if available
    const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET;
    if (webhookSecret) {
      event = stripe.webhooks.constructEvent(req.body, sig, webhookSecret);
    } else {
      // If no webhook secret, just parse the event
      event = req.body;
    }

    console.log(`📡 Webhook received: ${event.type}`);

    // ✅ Handle checkout.session.completed
    if (event.type === 'checkout.session.completed') {
      const session = event.data.object;
      
      console.log(`✅ Webhook: Payment successful for session: ${session.id}`);
      
      // Update order
      const order = await Order.findOneAndUpdate(
        { stripeSessionId: session.id },
        {
          paymentStatus: 'paid',
          stripePaymentId: session.payment_intent,
          status: 'Processing'
        },
        { new: true }
      );

      if (order) {
        console.log(`✅ Webhook: Order ${order.orderId} updated successfully!`);
      } else {
        console.log(`⚠️ Webhook: Order not found for session: ${session.id}`);
      }
    }

    res.json({ received: true });

  } catch (error) {
    console.error('❌ Webhook error:', error);
    return res.status(400).send(`Webhook Error: ${error.message}`);
  }
});

module.exports = router;