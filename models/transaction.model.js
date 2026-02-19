const mongoose = require("mongoose");

const transactionSchema = new mongoose.Schema(
  {
    fromAccountId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Account",
      required: true,
    },

    toAccountId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Account",
      required: true,
    },
    status: {
      type: String,
      enum: {
        values: ["PENDING", "COMPLETED", "FAILED", "REFUNDED", "REVERSED"],
        message:
          "Status must be either PENDING, COMPLETED, FAILED, REFUNDED, or REVERSED",
      },
      default: "PENDING",
    },

    amount: {
      type: Number,
      required: true,
    },

    idempotencyKey: {
      type: String,
      required: true,
      unique: true,
    },
  },
  { timestamps: true },
);

module.exports = mongoose.model("Transaction", transactionSchema);
