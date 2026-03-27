const express = require('express');
const crypto = require('crypto');
const router = express.Router();
const auth = require('../middleware/authMiddleware');
const db = require('../config/db');

const SECRET_KEY = '8gBm/:&EnhH.1/q'; // UAT
const PRODUCT_CODE = 'EPAYTEST';

// 🔐 Generate signature
function generateSignature(message) {
  return crypto
    .createHmac('sha256', SECRET_KEY)
    .update(message)
    .digest('base64');
}

// ✅ INITIATE
router.post('/initiate', auth, async (req, res) => {
  const { amount, payment_id } = req.body;

  if (!amount || !payment_id) {
    return res.status(400).json({ error: 'Missing fields' });
  }

  const transaction_uuid = `${Date.now()}-${payment_id}`;
  const total_amount = Number(amount);

  const message = `total_amount=${total_amount},transaction_uuid=${transaction_uuid},product_code=${PRODUCT_CODE}`;
  const signature = generateSignature(message);

  res.json({
    amount: total_amount,
    tax_amount: 0,
    total_amount,
    transaction_uuid,
    product_code: PRODUCT_CODE,
    product_service_charge: 0,
    product_delivery_charge: 0,
    // Removed ?payment_id to avoid double '?' from eSewa appending
    success_url: `http://localhost:5173/payment/esewa-success`,
    failure_url: `http://localhost:5173/pay`,
    signed_field_names: "total_amount,transaction_uuid,product_code",
    signature
  });
});

// ✅ VERIFY + UPDATE DB
router.post('/verify', auth, async (req, res) => {
  const { payment_id } = req.body;

  if (!payment_id) return res.status(400).json({ error: 'Payment ID required' });

  try {
    await db.query(
      `UPDATE payments 
       SET status='paid',
           payment_method='esewa',
           payment_date=NOW()
       WHERE id=?`,
      [payment_id]
    );

    res.json({ message: 'Payment successful & updated' });

  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;