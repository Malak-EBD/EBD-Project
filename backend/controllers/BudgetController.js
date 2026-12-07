const Budget = require("../models/Budget");
const Transaction = require("../models/Transaction");
const Notification = require("../models/Notification");

// "2026-12" -> first day of that month and first day of the next month (UTC)
const monthRange = (month) => {
  const [year, m] = month.split("-").map(Number);
  return { start: new Date(Date.UTC(year, m - 1, 1)), end: new Date(Date.UTC(year, m, 1)) };
};

// total spent by a user in a month
const getSpent = async (userId, month) => {
  const { start, end } = monthRange(month);
  const transactions = await Transaction.find({ user: userId, date: { $gte: start, $lt: end } });
  return transactions.reduce((sum, t) => sum + t.amount, 0);
};

// compares spending with the budget and creates an alert if needed
const checkBudget = async (userId, month) => {
  const budget = await Budget.findOne({ user: userId, month });
  if (!budget) return;

  const spent = await getSpent(userId, month);
  let type = null;
  if (spent >= budget.amount) type = "BUDGET_EXCEEDED";
  else if (spent >= budget.amount * budget.alertThreshold) type = "BUDGET_NEARLY_REACHED";
  if (!type) return;

  const alreadySent = await Notification.findOne({ budget: budget._id, type });
  if (alreadySent) return;

  const message =
    type === "BUDGET_EXCEEDED"
      ? `You have exceeded your ${month} budget: ${spent} / ${budget.amount} ${budget.currency}.`
      : `You have used ${Math.round((spent / budget.amount) * 100)}% of your ${month} budget.`;

  await Notification.create({
    user: userId, budget: budget._id, type, message, spent, limit: budget.amount,
  });
};

// POST /api/budgets  -> create the month's budget, or update it if it exists
exports.setBudget = async (req, res) => {
  try {
    const { month, amount, alertThreshold } = req.body;
    let budget = await Budget.findOne({ user: req.userId, month });
    let status = 200;

    if (budget) {
      budget.amount = amount;
      if (alertThreshold !== undefined) budget.alertThreshold = alertThreshold;
      await budget.save();
      await Notification.deleteMany({ budget: budget._id }); // limit changed: alerts can fire again
    } else {
      budget = await Budget.create({ user: req.userId, month, amount, alertThreshold });
      status = 201;
    }

    await checkBudget(req.userId, month);
    res.status(status).json(budget);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
};

// GET /api/budgets/:month -> the budget of that month + how much was spent
exports.getBudgetSummary = async (req, res) => {
  try {
    const budget = await Budget.findOne({ user: req.userId, month: req.params.month });
    const spent = await getSpent(req.userId, req.params.month);
    res.json({ budget, spent });
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
};

exports.monthRange = monthRange;
exports.checkBudget = checkBudget;
