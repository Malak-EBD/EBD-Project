const mongoose = require("mongoose");
const Transaction = require("../models/Transaction");
const Budget = require("../models/Budget");
const CategoryGoal = require("../models/Spending");

// Helper: "2026-12" -> { start, end } in UTC
const getMonthRange = (monthStr) => {
  const [year, m] = monthStr.split("-").map(Number);
  return {
    start: new Date(Date.UTC(year, m - 1, 1)),
    end: new Date(Date.UTC(year, m, 1)),
  };
};

// Helper: "2026-12" -> "2026-11" (or "2026-01" -> "2025-12")
const getPreviousMonth = (monthStr) => {
  const [year, m] = monthStr.split("-").map(Number);
  const prevYear = m === 1 ? year - 1 : year;
  const prevM = m === 1 ? 12 : m - 1;
  return `${prevYear}-${String(prevM).padStart(2, "0")}`;
};

// GET /api/spending-charts?month=2026-12
const getSpendingCharts = async (req, res) => {
  try {
    const rawUserId = req.user.id || req.user._id;
    const userId = new mongoose.Types.ObjectId(rawUserId);
    const month = req.query.month || new Date().toISOString().slice(0, 7);
    const prevMonth = getPreviousMonth(month);

    const currRange = getMonthRange(month);
    const prevRange = getMonthRange(prevMonth);

    const [currentExpenses, previousExpenses, budget, goalDoc] = await Promise.all([
      Transaction.aggregate([
        { $match: { user: userId, type: "expense", date: { $gte: currRange.start, $lt: currRange.end } } },
        { $group: { _id: { $toLower: "$category" }, total: { $sum: "$amount" } } },
      ]),
      Transaction.aggregate([
        { $match: { user: userId, type: "expense", date: { $gte: prevRange.start, $lt: prevRange.end } } },
        { $group: { _id: { $toLower: "$category" }, total: { $sum: "$amount" } } },
      ]),
      Budget.findOne({ user: userId, month }),
      CategoryGoal.findOne({ user: userId, month }),
    ]);

    const prevMap = Object.fromEntries(previousExpenses.map((p) => [p._id, p.total]));
    const goalMap = Object.fromEntries(
      (goalDoc?.categoryGoals || []).map((g) => [g.category.toLowerCase(), g.limit])
    );

    const allCategories = new Set([
      ...currentExpenses.map((c) => c._id),
      ...Object.keys(goalMap),
    ]);

    const currMap = Object.fromEntries(currentExpenses.map((c) => [c._id, c.total]));
    const totalSpent = currentExpenses.reduce((sum, c) => sum + c.total, 0);

    const categories = Array.from(allCategories).map((cat) => {
      const total = currMap[cat] || 0;
      const prevTotal = prevMap[cat] || 0;
      const change = total - prevTotal;
      const goalLimit = goalMap[cat] ?? null;

      return {
        category: cat,
        total,
        percentage: totalSpent > 0 ? Number(((total / totalSpent) * 100).toFixed(1)) : 0,
        prevTotal,
        change,
        trend: change > 0 ? "up" : change < 0 ? "down" : "same",
        goalLimit,
      };
    });

    res.status(200).json({
      month,
      prevMonth,
      totalSpent,
      totalBudget: budget ? budget.amount : null,
      currency: budget ? budget.currency : "EGP",
      categories,
    });
  } catch (error) {
    res.status(500).json({ message: "Failed to load spending charts", error: error.message });
  }
};

// POST /api/spending-charts/goals (Create or Update monthly budget & category spending goals)
const saveSpendingGoals = async (req, res) => {
  try {
    const userId = req.user.id || req.user._id;
    const { month, totalBudget, categoryGoals } = req.body;

    if (!month) {
      return res.status(400).json({ message: "Month (YYYY-MM) is required." });
    }

    let budget = null;
    if (totalBudget !== undefined && totalBudget !== "" && Number(totalBudget) > 0) {
      budget = await Budget.findOneAndUpdate(
        { user: userId, month },
        { amount: Number(totalBudget) },
        { new: true, upsert: true, runValidators: true }
      );
    }

    const cleanGoals = (categoryGoals || [])
      .filter((g) => g.category && g.category.trim() !== "" && Number(g.limit) >= 0)
      .map((g) => ({
        category: g.category.trim().toLowerCase(),
        limit: Number(g.limit),
      }));

    const savedGoals = await CategoryGoal.findOneAndUpdate(
      { user: userId, month },
      { categoryGoals: cleanGoals },
      { new: true, upsert: true, runValidators: true }
    );

    res.status(200).json({ budget, goals: savedGoals });
  } catch (error) {
    res.status(500).json({ message: "Failed to save spending goals", error: error.message });
  }
};

module.exports = { getSpendingCharts, saveSpendingGoals };