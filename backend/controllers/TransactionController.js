const Transaction = require("../models/Transaction");
const { monthRange, checkBudget } = require("./BudgetController");

// POST /api/transactions
exports.addTransaction = async (req, res) => {
  try {
    const { amount, category, description, date } = req.body;
    const transaction = await Transaction.create({
      user: req.userId,
      amount,
      category: category || "general",
      description,
      date,
    });
    const month = transaction.date.toISOString().slice(0, 7); // "2026-12"
    await checkBudget(req.userId, month);
    res.status(201).json(transaction);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
};

// GET /api/transactions?month=2026-12
exports.getTransactions = async (req, res) => {
  try {
    const filter = { user: req.userId };
    if (req.query.month) {
      const { start, end } = monthRange(req.query.month);
      filter.date = { $gte: start, $lt: end };
    }
    const transactions = await Transaction.find(filter).sort({ date: -1 });
    res.json(transactions);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
};

// DELETE /api/transactions/:id
exports.deleteTransaction = async (req, res) => {
  try {
    const deleted = await Transaction.findOneAndDelete({ _id: req.params.id, user: req.userId });
    if (!deleted) return res.status(404).json({ message: "Transaction not found" });
    res.json({ message: "Transaction deleted" });
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
};