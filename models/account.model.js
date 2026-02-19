const mongoose = require("mongoose");
const Ledger = require("../models/leadger.model");

const accountSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },

    status: {
      type: String,
      enum: {
        values: ["ACTIVE", "FROZEN", "CLOSED"],
        message: "Status must be either ACTIVE, FROZEN, or CLOSED",
      },
      default: "ACTIVE",
    },

    currency: {
      type: String,
      required: true,
      default: "INR",
    },
  },
  { timestamps: true },
);

accountSchema.index({ userId: 1, status: 1 });

accountSchema.methods.getBalance = async function () {
  const result = await Ledger.aggregate([
    {
      $match: { accountId: this._id },
    },
    {
      $group: {
        _id: null,
        totalDebit: {
          $sum: {
            $cond: [{ $eq: ["$type", "DEBIT"] }, "$amount", 0],
          },
        },
        totalCredit: {
          $sum: {
            $cond: [{ $eq: ["$type", "CREDIT"] }, "$amount", 0],
          },
        },
      },
    },
    {
      $project: {
        _id: 0,
        balance: { $subtract: ["$totalCredit", "$totalDebit"] },
      },
    },
  ]);

  if (result.length) {
    return result[0].balance;
  }

  return result[0].balance || 0;
};

module.exports = mongoose.model("Account", accountSchema);
