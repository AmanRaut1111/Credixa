const mongoose = require("mongoose");
const { create } = require("./leadger.model");

const tokenblackListSchema = new mongoose.Schema(
  {
    token: {
      type: String,
      required: true,
      unique: true,
    },
  },
  { timestamps: true },
);

tokenblackListSchema.index(
  { createdAt: 1 },
  { expireAfterSeconds: 60 * 60 * 24 * 3 },
);
mongoose.model("BlackList", tokenblackListSchema);

module.exports = mongoose.model("BlackList");
