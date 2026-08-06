const mongoose = require('mongoose');

const paymentSchema = new mongoose.Schema({
  // ===== PAYMENT GATEWAYS =====
  gateways: {
    easypaisa: {
      enabled: {
        type: Boolean,
        default: true
      },
      accountNumber: {
        type: String,
        default: '0333-1234567'
      },
      accountTitle: {
        type: String,
        default: 'SmartBake Hub'
      }
    },
    jazzcash: {
      enabled: {
        type: Boolean,
        default: true
      },
      accountNumber: {
        type: String,
        default: '0333-7654321'
      },
      accountTitle: {
        type: String,
        default: 'SmartBake Hub'
      }
    },
    bankTransfer: {
      enabled: {
        type: Boolean,
        default: true
      },
      bankName: {
        type: String,
        default: 'HBL'
      },
      accountNumber: {
        type: String,
        default: '1234-567890-01'
      },
      accountTitle: {
        type: String,
        default: 'SmartBake Hub'
      },
      branchCode: {
        type: String,
        default: '1234'
      }
    },
    creditCard: {
      enabled: {
        type: Boolean,
        default: false
      },
      merchantId: {
        type: String,
        default: ''
      },
      secretKey: {
        type: String,
        default: ''
      },
      publicKey: {
        type: String,
        default: ''
      }
    },
    cashOnDelivery: {
      enabled: {
        type: Boolean,
        default: true
      },
      additionalFee: {
        type: Number,
        default: 0
      },
      maxOrderAmount: {
        type: Number,
        default: 5000
      }
    }
  },

  // ===== PAYMENT SETTINGS =====
  settings: {
    currency: {
      type: String,
      enum: ['PKR', 'USD', 'EUR', 'GBP'],
      default: 'PKR'
    },
    taxRate: {
      type: Number,
      default: 0
    },
    deliveryFee: {
      type: Number,
      default: 150
    },
    freeDeliveryThreshold: {
      type: Number,
      default: 1000
    },
    minimumOrderAmount: {
      type: Number,
      default: 0
    },
    enableMultiCurrency: {
      type: Boolean,
      default: false
    },
    enablePartialPayment: {
      type: Boolean,
      default: false
    },
    enableWalletPayment: {
      type: Boolean,
      default: true
    },
    refundPolicy: {
      type: String,
      default: 'Refunds will be processed within 5-7 business days.'
    },
    paymentTimeout: {
      type: Number,
      default: 15
    }
  },

  // ===== TRANSACTIONS =====
  transactions: [{
    transactionId: {
      type: String,
      required: true
    },
    orderId: {
      type: String,
      required: true
    },
    customer: {
      type: String,
      required: true
    },
    customerId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    },
    amount: {
      type: Number,
      required: true
    },
    method: {
      type: String,
      enum: ['easypaisa', 'jazzcash', 'bankTransfer', 'creditCard', 'cashOnDelivery', 'wallet'],
      required: true
    },
    status: {
      type: String,
      enum: ['pending', 'completed', 'failed', 'refunded', 'cancelled'],
      default: 'pending'
    },
    reference: {
      type: String,
      default: ''
    },
    notes: {
      type: String,
      default: ''
    },
    date: {
      type: Date,
      default: Date.now
    }
  }],

  updatedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },
  updatedAt: {
    type: Date,
    default: Date.now
  }
}, {
  timestamps: true
});

// Static method to get payment settings (singleton pattern)
paymentSchema.statics.getPaymentSettings = async function() {
  let payment = await this.findOne();
  if (!payment) {
    payment = await this.create({});
  }
  return payment;
};

// Method to add transaction
paymentSchema.methods.addTransaction = function(transactionData) {
  this.transactions.push(transactionData);
  return this;
};

// Method to get transaction stats
paymentSchema.methods.getTransactionStats = function() {
  const transactions = this.transactions;
  return {
    totalTransactions: transactions.length,
    totalRevenue: transactions.reduce((sum, t) => sum + t.amount, 0),
    completed: transactions.filter(t => t.status === 'completed').length,
    pending: transactions.filter(t => t.status === 'pending').length,
    failed: transactions.filter(t => t.status === 'failed').length,
    refunded: transactions.filter(t => t.status === 'refunded').length,
    cancelled: transactions.filter(t => t.status === 'cancelled').length
  };
};

module.exports = mongoose.model('Payment', paymentSchema);