const mongoose = require("mongoose");
const accountModel = require("./account.model");

const ledgerSchema = new mongoose.Schema({
  accountId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Account",
    required: true,
    index: true,
  },
  amount: {
    type: Number,
    required: true,
    immutable: true,
  },
  transaction: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Transaction",
    required: true,
  },

  type: {
    type: String,
    enum: {
      values: ["DEBIT", "CREDIT"],
      message: "Type must be either DEBIT or CREDIT",
    },
    required: true,
  },
});

function preventLeadgerModification() {
  throw new Error("Ledger entries cannot be modified or deleted");
}

ledgerSchema.pre("findOneAndUpdate", preventLeadgerModification);
ledgerSchema.pre("updateOne", preventLeadgerModification);
ledgerSchema.pre("deleteOne", preventLeadgerModification);
ledgerSchema.pre("deleteMany", preventLeadgerModification);

module.exports = mongoose.model("Ledger", ledgerSchema);
