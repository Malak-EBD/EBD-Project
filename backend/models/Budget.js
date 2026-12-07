const mongoose = require("mongoose");
const { Schema } = mongoose;

const budgetSchema = new Schema(
  {
    user: { type: Schema.Types.ObjectId, ref: "User", required: true, index: true },
    month: { type: String, required: true, match: /^\d{4}-(0[1-9]|1[0-2])$/ }, // "2026-12"
    amount: { type: Number, required: true, min: 1 }, // monthly limit
    alertThreshold: { type: Number, default: 0.8, min: 0, max: 1 }, // warn at 80%
    currency: { type: String, default: "EGP" },
  },
  { timestamps: true }
);

// one budget per user per month
budgetSchema.index({ user: 1, month: 1 }, { unique: true });

module.exports = mongoose.model("Budget", budgetSchema);