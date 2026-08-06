const express = require('express');
const router = express.Router();
const Review = require('../../models/Review');
const { auth, isAdmin } = require('../../middleware/auth');

console.log('✅ Review routes loaded successfully!');

// ============================================
// GET ALL REVIEWS
// ============================================
router.get('/', auth, isAdmin, async (req, res) => {
  try {
    console.log('📡 GET /api/admin/reviews called');
    const reviews = await Review.find().sort({ createdAt: -1 });
    console.log(`✅ Found ${reviews.length} reviews`);
    res.json(reviews);
  } catch (error) {
    console.error('❌ Error fetching reviews:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// ============================================
// GET SINGLE REVIEW
// ============================================
router.get('/:id', auth, isAdmin, async (req, res) => {
  try {
    const review = await Review.findById(req.params.id);
    if (!review) {
      return res.status(404).json({ message: 'Review not found' });
    }
    res.json(review);
  } catch (error) {
    console.error('❌ Error fetching review:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// ============================================
// CREATE REVIEW (Public - from customers)
// ============================================
router.post('/', auth, async (req, res) => {
  try {
    console.log('📡 POST /api/reviews called');
    const { productName, productImage, rating, review } = req.body;

    if (!productName || !rating || !review) {
      return res.status(400).json({ message: 'Please fill in all required fields' });
    }

    const newReview = new Review({
      productName,
      productImage: productImage || '/images/cakes/default.jpg',
      customerName: req.user.name || 'Customer',
      customerEmail: req.user.email,
      rating,
      review,
      status: 'pending',
      helpful: 0,
      replies: []
    });

    await newReview.save();
    console.log(`✅ Review created by ${req.user.name}`);
    res.status(201).json(newReview);
  } catch (error) {
    console.error('❌ Error creating review:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// ============================================
// UPDATE REVIEW STATUS (Approve/Reject)
// ============================================
router.put('/:id/status', auth, isAdmin, async (req, res) => {
  try {
    console.log(`📡 PUT /api/admin/reviews/${req.params.id}/status`);
    const { status } = req.body;

    if (!status || !['pending', 'approved', 'rejected'].includes(status)) {
      return res.status(400).json({ message: 'Invalid status' });
    }

    const review = await Review.findById(req.params.id);
    if (!review) {
      return res.status(404).json({ message: 'Review not found' });
    }

    review.status = status;
    await review.save();

    console.log(`✅ Review status updated to ${status}`);
    res.json({ 
      message: `Review ${status} successfully`,
      review: review
    });
  } catch (error) {
    console.error('❌ Error updating review status:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// ============================================
// UPDATE REVIEW (Full update - Admin only)
// ============================================
router.put('/:id', auth, isAdmin, async (req, res) => {
  try {
    console.log(`📡 PUT /api/admin/reviews/${req.params.id}`);
    const { productName, productImage, rating, review, status, helpful } = req.body;

    const reviewDoc = await Review.findById(req.params.id);
    if (!reviewDoc) {
      return res.status(404).json({ message: 'Review not found' });
    }

    if (productName) reviewDoc.productName = productName;
    if (productImage) reviewDoc.productImage = productImage;
    if (rating) reviewDoc.rating = rating;
    if (review) reviewDoc.review = review;
    if (status) reviewDoc.status = status;
    if (helpful !== undefined) reviewDoc.helpful = helpful;

    await reviewDoc.save();
    console.log(`✅ Review updated`);
    res.json(reviewDoc);
  } catch (error) {
    console.error('❌ Error updating review:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// ============================================
// ADD REPLY TO REVIEW
// ============================================
router.post('/:id/reply', auth, isAdmin, async (req, res) => {
  try {
    console.log(`📡 POST /api/admin/reviews/${req.params.id}/reply`);
    const { text } = req.body;

    if (!text) {
      return res.status(400).json({ message: 'Reply text is required' });
    }

    const review = await Review.findById(req.params.id);
    if (!review) {
      return res.status(404).json({ message: 'Review not found' });
    }

    const reply = {
      name: req.user.name || 'Admin',
      text: text,
      date: new Date()
    };

    review.replies.push(reply);
    await review.save();

    console.log(`✅ Reply added to review`);
    res.json({ 
      message: 'Reply added successfully',
      review: review
    });
  } catch (error) {
    console.error('❌ Error adding reply:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// ============================================
// DELETE REVIEW
// ============================================
router.delete('/:id', auth, isAdmin, async (req, res) => {
  try {
    console.log(`🗑️ DELETE /api/admin/reviews/${req.params.id}`);
    
    const review = await Review.findById(req.params.id);
    if (!review) {
      return res.status(404).json({ message: 'Review not found' });
    }

    await review.deleteOne();
    console.log(`✅ Review deleted successfully`);
    res.json({ message: 'Review deleted successfully' });
  } catch (error) {
    console.error('❌ Error deleting review:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// ============================================
// GET REVIEW STATS
// ============================================
router.get('/stats/summary', auth, isAdmin, async (req, res) => {
  try {
    const total = await Review.countDocuments();
    const approved = await Review.countDocuments({ status: 'approved' });
    const pending = await Review.countDocuments({ status: 'pending' });
    const rejected = await Review.countDocuments({ status: 'rejected' });
    
    const ratingResult = await Review.aggregate([
      { $group: { _id: null, avgRating: { $avg: '$rating' } } }
    ]);
    const averageRating = ratingResult.length > 0 ? Math.round(ratingResult[0].avgRating * 10) / 10 : 0;

    res.json({
      total,
      approved,
      pending,
      rejected,
      averageRating
    });
  } catch (error) {
    console.error('❌ Error fetching review stats:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// ============================================
// GET REVIEWS BY STATUS
// ============================================
router.get('/status/:status', auth, isAdmin, async (req, res) => {
  try {
    const { status } = req.params;
    if (!['pending', 'approved', 'rejected'].includes(status)) {
      return res.status(400).json({ message: 'Invalid status' });
    }

    const reviews = await Review.find({ status }).sort({ createdAt: -1 });
    res.json(reviews);
  } catch (error) {
    console.error('❌ Error fetching reviews by status:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// ============================================
// SEARCH REVIEWS
// ============================================
router.get('/search/:query', auth, isAdmin, async (req, res) => {
  try {
    const query = req.params.query;
    const reviews = await Review.find({
      $or: [
        { productName: { $regex: query, $options: 'i' } },
        { customerName: { $regex: query, $options: 'i' } },
        { review: { $regex: query, $options: 'i' } }
      ]
    }).sort({ createdAt: -1 });
    res.json(reviews);
  } catch (error) {
    console.error('❌ Error searching reviews:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

module.exports = router;