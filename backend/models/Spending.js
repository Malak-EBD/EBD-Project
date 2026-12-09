const mongoose = require("mongoose");
const { Schema } = mongoose;

const categoryGoalSchema = new Schema(
  {
    user: { type: Schema.Types.ObjectId, ref: "User", required: true, index: true },
    month: { type: String, required: true, match: /^\d{4}-(0[1-9]|1[0-2])$/ }, // e.g. "2026-12"
    categoryGoals: [
      {
        category: { type: String, required: true, trim: true },
        limit: { type: Number, required: true, min: 0 },
      },
    ],
  },
  { timestamps: true }
);

categoryGoalSchema.index({ user: 1, month: 1 }, { unique: true });

module.exports = mongoose.model("CategoryGoal", categoryGoalSchema);