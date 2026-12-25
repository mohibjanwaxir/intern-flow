const mongoose = require("mongoose");

const paymentSchema = new mongoose.Schema(
  {
    intern: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true
    },
    courseName: {
      type: String,
      required: true,
      trim: true
    },
    amount: {
      type: Number,
      required: true,
      min: 1
    },
    currency: {
      type: String,
      default: "PKR"
    },
    paymentMethod: {
      type: String,
      enum: ["jazzcash", "easypaisa", "stripe", "test"],
      default: "test"
    },
    transactionId: {
      type: String,
      unique: true,
      sparse: true
    },
    status: {
      type: String,
      enum: ["pending", "completed", "failed", "refunded"],
      default: "pending"
    },
    paidAt: {
      type: Date,
      default: null
    }
  },
  { timestamps: true }
);

module.exports = mongoose.model("Payment", paymentSchema);