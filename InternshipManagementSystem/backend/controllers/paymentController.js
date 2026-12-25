const asyncHandler = require("express-async-handler");
const Payment = require("../models/Payment");

exports.createPayment = asyncHandler(async (req, res) => {
  const { courseName, amount, paymentMethod } = req.body;

  if (!courseName || !amount || Number(amount) <= 0) {
    return res.status(400).json({
      success: false,
      message: "Course name and valid amount are required."
    });
  }

  const allowedMethods = ["jazzcash", "easypaisa", "stripe", "test"];

  if (paymentMethod && !allowedMethods.includes(paymentMethod)) {
    return res.status(400).json({
      success: false,
      message: "Invalid payment method."
    });
  }

  const payment = await Payment.create({
    intern: req.user._id,
    courseName,
    amount: Number(amount),
    paymentMethod: paymentMethod || "test",
    status: "pending"
  });

  res.status(201).json({
    success: true,
    message: "Payment record created.",
    payment
  });
});

exports.completeTestPayment = asyncHandler(async (req, res) => {
  const payment = await Payment.findOne({
    _id: req.params.id,
    intern: req.user._id,
    paymentMethod: "test"
  });

  if (!payment) {
    return res.status(404).json({
      success: false,
      message: "Test payment not found."
    });
  }

  if (payment.status !== "pending") {
    return res.status(400).json({
      success: false,
      message: "This payment has already been processed."
    });
  }

  payment.status = "completed";
  payment.transactionId = `TEST-${Date.now()}-${payment._id}`;
  payment.paidAt = new Date();

  await payment.save();

  res.json({
    success: true,
    message: "Test payment completed successfully.",
    payment
  });
});

exports.getMyPayments = asyncHandler(async (req, res) => {
  const payments = await Payment.find({
    intern: req.user._id
  }).sort({ createdAt: -1 });

  res.json({
    success: true,
    payments
  });
});

exports.getAllPayments = asyncHandler(async (req, res) => {
  const payments = await Payment.find()
    .populate("intern", "name email")
    .sort({ createdAt: -1 });

  res.json({
    success: true,
    payments
  });
});